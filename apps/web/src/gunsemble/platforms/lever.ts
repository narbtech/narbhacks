import { accessory } from "../geometry/accessories";
import { memo, type PartGeo, type Vec3 } from "../geometry/kit";
import * as lv from "../geometry/lever";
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

/** Barrel options share one shape: length, profile, thread and magazine length. */
function barrelOption(
  id: string,
  brand: string,
  name: string,
  price: number,
  blurb: string,
  len: number,
  opts: { threaded?: boolean; profile?: lv.BarrelProfile; half?: boolean } = {}
): Product {
  const threaded = !!opts.threaded;
  const half = !!opts.half;
  return {
    id,
    brand,
    name,
    price,
    blurb,
    ...(threaded
      ? { regulatory: ["barrel.threaded"], tags: ["threaded"] }
      : {}),
    p: {
      len,
      lengthIn: len,
      threaded,
      profile: opts.profile ?? "round",
      half,
      rounds: lv.tubeCapacity(len, half),
    },
  } as Product;
}

const barrels: Product[] = tag(
  [
    barrelOption(
      "lv-bbl-165",
      "Marlin",
      '1895 Trapper-style 16.5" threaded barrel',
      380,
      "Short, handy barrel threaded 11/16-24 at the muzzle for a brake or suppressor; ships with a thread protector.",
      16.5,
      { threaded: true }
    ),
    barrelOption(
      "lv-bbl-185",
      "Marlin",
      '1895 Guide Gun 18.5" barrel',
      340,
      "The classic brush-gun length: quick to the shoulder with enough tube under it for six rounds.",
      18.5
    ),
    barrelOption(
      "lv-bbl-22",
      "Marlin",
      '1895 Classic 22" barrel',
      360,
      "Longer barrel for a longer sight radius, a little more velocity and a full-length magazine tube.",
      22
    ),
    barrelOption(
      "lv-bbl-161",
      "Factory",
      'Round barrel, 16.1"',
      320,
      "The shortest common lever-gun barrel, with a full-length tube under it.",
      16.1
    ),
    barrelOption(
      "lv-bbl-161t",
      "Factory",
      'Round barrel, 16.1", threaded',
      360,
      "Short barrel threaded 11/16-24 for a brake or suppressor, the modern carbine layout.",
      16.1,
      { threaded: true }
    ),
    barrelOption(
      "lv-bbl-185t",
      "Factory",
      'Round barrel, 18.5", threaded',
      360,
      "Guide-gun length with a threaded muzzle and a thread protector.",
      18.5,
      { threaded: true }
    ),
    barrelOption(
      "lv-bbl-20",
      "Factory",
      'Round barrel, 20"',
      330,
      "Carbine-length round barrel, the length of most 336-pattern and 1873-pattern carbines.",
      20
    ),
    barrelOption(
      "lv-bbl-24",
      "Factory",
      'Round barrel, 24"',
      370,
      "Rifle-length round barrel with a full-length magazine.",
      24
    ),
    barrelOption(
      "lv-bbl-24h",
      "Factory",
      'Round barrel, 24", half magazine',
      370,
      "Rifle-length barrel with a short tube that stops halfway: lighter up front, fewer rounds.",
      24,
      { half: true }
    ),
    barrelOption(
      "lv-bbl-26h",
      "Factory",
      'Round barrel, 26", half magazine',
      390,
      "Long sporting barrel over a traditional half-length magazine.",
      26,
      { half: true }
    ),
    barrelOption(
      "lv-bbl-oct-185",
      "Factory",
      'Octagon barrel, 18.5"',
      390,
      "Straight octagon barrel in carbine length, the flats running from receiver to muzzle.",
      18.5,
      { profile: "oct" }
    ),
    barrelOption(
      "lv-bbl-oct-20",
      "Factory",
      'Octagon barrel, 20"',
      400,
      "Octagon barrel in the length of most brass-framed pistol-cartridge rifles.",
      20,
      { profile: "oct" }
    ),
    barrelOption(
      "lv-bbl-oct-22",
      "Factory",
      'Octagon barrel, 22"',
      410,
      "Octagon barrel with a full-length tube, as on the big-bore brass-framed rifles.",
      22,
      { profile: "oct" }
    ),
    barrelOption(
      "lv-bbl-oct-24",
      "Factory",
      'Octagon barrel, 24"',
      420,
      "Long octagon barrel in the old sporting-rifle style.",
      24,
      { profile: "oct" }
    ),
    barrelOption(
      "lv-bbl-oct-26",
      "Factory",
      'Octagon barrel, 26"',
      440,
      "The longest octagon barrel, with a full-length magazine.",
      26,
      { profile: "oct" }
    ),
    barrelOption(
      "lv-bbl-oct-26h",
      "Factory",
      'Octagon barrel, 26", half magazine',
      440,
      "Long octagon barrel over a half magazine: the classic 1886 sporting rifle look.",
      26,
      { profile: "oct", half: true }
    ),
  ],
  { category: "barrel", requires: ["marlin.1895"] }
);

const receivers: Product[] = tag(
  [
    {
      id: "lv-rcv-large",
      brand: "Factory",
      name: "Large-frame receiver, side gate (.45-70 class)",
      price: 0,
      blurb:
        "Flat-sided steel receiver sized for big-bore rifle cartridges, with side ejection and a loading gate.",
      p: { frame: "large", mat: "metal", gate: true, size: "full" },
    },
    {
      id: "lv-rcv-large-brass",
      brand: "Factory",
      name: "Brass-finish large-frame receiver, side gate",
      price: 150,
      blurb:
        "The same big-bore receiver in polished brass, with a steel loading gate on the right.",
      p: { frame: "large", mat: "brass", gate: true, size: "full" },
    },
    {
      id: "lv-rcv-large-tube",
      brand: "Factory",
      name: "Brass-finish large-frame receiver, tube-fed",
      price: 120,
      blurb:
        "Brass receiver without a gate: the inner magazine tube is drawn out at the muzzle end and loaded from the front.",
      p: { frame: "large", mat: "brass", gate: false, size: "full" },
    },
    {
      id: "lv-rcv-large-steel-tube",
      brand: "Factory",
      name: "Large-frame receiver, tube-fed",
      price: 0,
      blurb:
        "Steel receiver with no side gate; cartridges go in through a port near the front of the magazine tube.",
      p: { frame: "large", mat: "metal", gate: false, size: "full" },
    },
    {
      id: "lv-rcv-small",
      brand: "Factory",
      name: "Pistol-cartridge receiver, top eject (1892 class)",
      price: 0,
      blurb:
        "Shorter, slimmer receiver for revolver cartridges. Empties leave through the top, over an exposed bolt.",
      p: { frame: "small", mat: "metal", gate: true, size: "compact" },
    },
  ],
  { category: "action.part", requires: ["marlin.1895"] }
);

const forends: Product[] = tag(
  [
    {
      id: "lv-fe-wood",
      brand: "Marlin",
      name: "Walnut forend with steel cap",
      price: 120,
      blurb:
        "Traditional wood forend wrapped around the barrel and magazine tube, held by a steel forend cap.",
      p: { style: "wood", kind: "classic" },
    },
    {
      id: "lv-fe-mi",
      brand: "Midwest Industries",
      name: "Marlin 1895 M-LOK handguard",
      price: 190,
      blurb:
        "Octagonal aluminium handguard with M-LOK slots at 3, 6 and 9 o'clock and a short top rail at the front.",
      p: { style: "mlok", shape: "oct", len: 300 },
    },
    {
      id: "lv-fe-rpp",
      brand: "Ranger Point Precision",
      name: "Marlin M-LOK handguard",
      price: 180,
      blurb:
        "Slim, rounded aluminium handguard that keeps the lever gun's lines and adds M-LOK slots for a light.",
      p: { style: "mlok", shape: "round", len: 250 },
    },
    {
      id: "lx-midwest-1895-sight-system",
      brand: "Midwest Industries",
      name: "Midwest Industries Marlin 1895 M-LOK extended sight system, .30-30",
      price: 260,
      blurb:
        "M-LOK handguard whose top rail runs on past the front of the guard over the barrel, as a base for sights.",
      p: { style: "mlok", shape: "oct", len: 300, ext: true },
    },
    {
      id: "lv-fe-carbine",
      brand: "Factory",
      name: "Carbine forend with barrel band",
      price: 110,
      blurb:
        "Short walnut forend held by a steel barrel band instead of a cap, the saddle-ring carbine look.",
      p: { style: "wood", kind: "carbine" },
    },
    {
      id: "lv-fe-lam",
      brand: "Factory",
      name: "Laminated beavertail forend",
      price: 140,
      blurb:
        "Fuller, wider forend in laminated hardwood; pick the Laminate or Grey Laminate finish to match the stock.",
      p: { style: "wood", kind: "lam" },
    },
    {
      id: "lv-fe-synth",
      brand: "Factory",
      name: "Black synthetic forend with M-LOK slots",
      price: 90,
      blurb:
        "Black polymer forend in the factory shape, with M-LOK slots on both sides for a light or rail section.",
      p: { style: "synth", kind: "synth" },
    },
  ],
  { category: "handguard", requires: ["marlin.1895"] }
);

const stocks: Product[] = tag(
  [
    {
      id: "lv-st-pistol",
      brand: "Marlin",
      name: "1895 pistol-grip walnut stock",
      price: 260,
      blurb:
        "Walnut buttstock with a capped pistol grip that puts the firing hand at a natural angle.",
      p: { style: "pistol" },
    },
    {
      id: "lv-st-straight",
      brand: "Marlin",
      name: "1895 Classic straight-grip walnut stock",
      price: 250,
      blurb:
        "Slim straight wrist in the old cowboy style; fastest to work the lever from the shoulder.",
      p: { style: "straight" },
    },
    {
      id: "lv-st-adj",
      regulatory: ["stock.folding-or-telescoping"],
      brand: "Midwest Industries",
      name: "Lever Action Stock Adapter with collapsible stock",
      price: 230,
      blurb:
        "Adapter that fits an AR-pattern buffer tube and grip, with a collapsible polymer stock carrying M-LOK slots.",
      p: { style: "adjustable" },
    },
    {
      id: "lx-chisel-marlin-stock",
      brand: "Chisel Machining",
      name: "Chisel Machining Marlin lever action aluminium stock",
      price: 330,
      blurb:
        "Skeletonised machined-aluminium buttstock with a pistol grip, cut out to save weight.",
      p: { style: "chisel" },
    },
    {
      id: "lv-st-crescent",
      brand: "Factory",
      name: "Straight-grip stock with crescent butt plate",
      price: 270,
      blurb:
        "Straight-wrist walnut stock ending in a curved steel crescent plate that hooks over the shoulder.",
      p: { style: "crescent" },
    },
    {
      id: "lv-st-carbine",
      brand: "Factory",
      name: "Carbine stock with steel butt plate",
      price: 240,
      blurb:
        "Straight-wrist walnut carbine stock with a flat steel butt plate, the partner to the banded forend.",
      p: { style: "carbine" },
    },
    {
      id: "lv-st-synth",
      brand: "Factory",
      name: "Black synthetic pistol-grip stock",
      price: 150,
      blurb:
        "Weatherproof black polymer stock on the pistol-grip outline, with a rubber recoil pad.",
      p: { style: "synth" },
    },
    {
      id: "lv-st-lam",
      brand: "Factory",
      name: "Laminated Monte Carlo pistol-grip stock",
      price: 290,
      blurb:
        "Laminated hardwood stock with a higher, straight comb for a scope; choose a laminate finish to match.",
      p: { style: "lam" },
    },
  ],
  { category: "stock", requires: ["marlin.1895"] }
);

const levers: Product[] = tag(
  [
    {
      id: "lv-lev-std",
      brand: "Marlin",
      name: "Standard loop lever",
      price: 90,
      blurb: "Factory lever with a snug loop sized for a bare hand.",
      p: { loop: "standard", wrap: "none" },
    },
    {
      id: "lv-lev-big",
      brand: "Ranger Point Precision",
      name: "Big Loop lever",
      price: 160,
      blurb:
        "Oversized loop with room for a gloved hand, so the action can be run fast without catching knuckles.",
      p: { loop: "large", wrap: "none" },
    },
    {
      id: "lv-lev-med",
      brand: "Factory",
      name: "Medium loop lever",
      price: 110,
      blurb:
        "A loop between the two: room for a glove without the big loop's reach.",
      p: { loop: "medium", wrap: "none" },
    },
    {
      id: "lv-lev-leather",
      brand: "Factory",
      name: "Leather-wrapped large loop lever",
      price: 150,
      blurb:
        "Large loop with a laced leather wrap that cushions the fingers on heavy recoil.",
      p: { loop: "large", wrap: "leather" },
    },
    {
      id: "lv-lev-cord",
      brand: "Factory",
      name: "Paracord-wrapped standard loop lever",
      price: 110,
      blurb:
        "Standard loop with a black cord wrap for grip in wet or cold weather.",
      p: { loop: "standard", wrap: "cord" },
    },
  ],
  { category: "action.part", requires: ["marlin.1895"] }
);

const sights: Product[] = tag(
  [
    {
      id: "lv-si-buck",
      brand: "Marlin",
      name: "Semi-buckhorn rear and hooded ramp front",
      price: 60,
      blurb:
        "Factory open sights: a notched buckhorn leaf on the barrel and a brass bead under a hood.",
      p: { rear: "buckhorn", front: "hooded" },
    },
    {
      id: "lv-si-xs",
      brand: "XS Sights",
      name: "Ghost Ring sight set for Marlin lever actions",
      price: 110,
      blurb:
        "Thick-rimmed aperture on the rear of the receiver with a white-stripe front post: fast and bright.",
      p: { rear: "xs", front: "xs" },
    },
    {
      id: "lv-si-skinner",
      brand: "Skinner Sights",
      name: "Marlin peep sight with brass blade front",
      price: 100,
      blurb:
        "Slim receiver peep with a brass aperture insert and a matching brass front blade.",
      p: { rear: "skinner", front: "skinner" },
    },
    {
      id: "lv-si-tang",
      brand: "Factory",
      name: "Folding tang peep sight with blade front",
      price: 140,
      blurb:
        "Tall aperture on a folding staff behind the hammer, for the longest sight radius the rifle allows.",
      p: { rear: "tang", front: "blade" },
    },
    {
      id: "lv-si-fiber",
      brand: "Factory",
      name: "Fibre-optic rear and front sight set",
      price: 70,
      blurb:
        "Open sights with glowing light pipes: two green dots at the rear, one red dot at the front.",
      p: { rear: "fiber", front: "fiber" },
    },
    {
      id: "lv-si-side",
      brand: "Factory",
      name: "Side-mounted receiver peep sight with blade front",
      price: 90,
      blurb:
        "Peep sight screwed to the left of the receiver, reaching over the top: no drilling on top, rail space kept free.",
      p: { rear: "side", front: "blade" },
    },
  ],
  { category: "sight.iron", requires: ["dovetail"] }
);

const rails: Product[] = tag(
  [
    {
      id: "lv-rail-std",
      brand: "Factory",
      name: "Receiver Picatinny rail",
      price: 60,
      blurb:
        "Picatinny rail over the receiver that runs out over the barrel, so an optic sits ahead of the hammer.",
      p: { kind: "generic", top: false },
    },
    {
      id: "lx-xs-lever-rail-1895",
      brand: "XS Sights",
      name: "XS Sights Lever Rail for Marlin 1895 (.45-70, .450, .444)",
      price: 90,
      blurb:
        "Long aluminium rail over receiver and barrel for the big-bore 1895, with a sloped heel at the rear.",
      p: { kind: "xs1895", top: false },
    },
    {
      id: "lx-xs-lever-rail-336",
      brand: "XS Sights",
      name: "XS Sights Lever Rail for Marlin 336 and 308MX",
      price: 90,
      blurb:
        "Shorter version of the lever rail sized for the 336-pattern receiver.",
      p: { kind: "xs336", top: false },
    },
    {
      id: "lv-rail-scout",
      brand: "Factory",
      name: "Scout rail on the barrel",
      price: 70,
      blurb:
        "Forward rail clamped to the barrel for a long-eye-relief or red dot optic; it clears top ejection.",
      p: { kind: "scout", top: true },
    },
  ],
  { category: "optic.mount", requires: ["marlin.1895"] }
);

const optics: Product[] = RIFLE_OPTICS;

const muzzles: Product[] = tag(
  [
    {
      id: "lv-mz-brake",
      brand: "Ranger Point Precision",
      name: "Marlin muzzle brake",
      price: 110,
      blurb:
        "Side-ported brake that takes a good share of the .45-70's kick out of each shot.",
      p: { style: "brake" },
    },
    {
      id: "lv-mz-can",
      category: "muzzle.suppressor",
      regulatory: ["nfa.suppressor"],
      brand: "SilencerCo",
      name: "Harvester Big Bore suppressor",
      price: 900,
      blurb:
        "Big-bore suppressor rated for heavy straight-wall cartridges; subsonic .45-70 loads become very quiet.",
      tags: ["nfa"],
      p: { style: "suppressor" },
    },
    {
      id: "lv-mz-flash",
      brand: "Factory",
      name: "Flash hider, 11/16-24",
      price: 60,
      blurb: "Open-prong flash hider that cuts the muzzle flash in low light.",
      p: { style: "flash" },
    },
    {
      id: "lv-mz-comp",
      brand: "Factory",
      name: "Linear compensator, 11/16-24",
      price: 120,
      blurb:
        "Sleeved device that throws blast forward, away from the shooter and anyone beside them.",
      p: { style: "comp" },
    },
  ],
  { category: "muzzle.device", requires: ["thread.11/16x24"] }
);

const lights = RIFLE_LIGHTS;

const cuffs: Product[] = tag(
  [
    {
      id: "lv-cuff-hunter",
      brand: "Hunter Company",
      name: "Leather buttstock cartridge holder",
      price: 45,
      blurb:
        "Laced leather sleeve that slips over the butt and carries six spare rounds on the right side.",
      p: { mat: "bakelite", rounds: 6 },
    },
    {
      id: "lv-cuff-tourbon",
      brand: "Tourbon",
      name: "Black leather buttstock shell holder",
      price: 35,
      blurb:
        "Black leather version with an elastic loop strip for six rifle cartridges.",
      p: { mat: "polymer", rounds: 6 },
    },
    {
      id: "lv-cuff-10",
      brand: "Factory",
      name: "Ten-round leather buttstock cuff",
      price: 50,
      blurb: "Longer leather cuff that carries ten rounds along the butt.",
      p: { mat: "bakelite", rounds: 10 },
    },
    {
      id: "lv-cuff-5",
      brand: "Factory",
      name: "Five-round elastic buttstock sleeve",
      price: 20,
      blurb: "Light black elastic sleeve for five spare rounds.",
      p: { mat: "polymer", rounds: 5 },
    },
  ],
  { category: "shell.carrier", requires: [] }
);

const slings: Product[] = tag(
  [
    {
      id: "lv-sl-leather",
      brand: "Factory",
      name: "Leather rifle sling with swivels",
      price: 50,
      blurb:
        "Plain brown leather strap on detachable swivels, the traditional carry.",
      p: { style: "leather" },
    },
    {
      id: "lv-sl-nylon",
      brand: "Factory",
      name: "Nylon rifle sling with swivels",
      price: 25,
      blurb: "Black nylon webbing sling that shrugs off rain and mud.",
      p: { style: "nylon" },
    },
    {
      id: "lv-sl-padded",
      brand: "Factory",
      name: "Padded neoprene rifle sling",
      price: 40,
      blurb:
        "Wide padded strap that spreads a heavy rifle's weight over the shoulder.",
      p: { style: "padded" },
    },
  ],
  { category: "sling", requires: [] }
);

const rings: Product[] = tag(
  [
    {
      id: "lv-ring-steel",
      brand: "Factory",
      name: "Saddle ring and stud",
      price: 30,
      blurb:
        "Steel ring on the left of the receiver, for a lanyard or a scabbard thong on horseback.",
      p: { mat: "metal" },
    },
    {
      id: "lv-ring-brass",
      brand: "Factory",
      name: "Brass saddle ring and stud",
      price: 35,
      blurb: "The saddle ring in brass, to match a brass receiver.",
      p: { mat: "brass" },
    },
  ],
  { category: "other", requires: [] }
);

const CORE = "Core parts";
const FURN = "Furniture";
const SIGHTS = "Optics & sights";
const ACCS = "Accessories";

const slots: SlotDef[] = [
  {
    id: "barrel",
    offers: ["marlin.1895"],
    label: "Barrel",
    section: CORE,
    options: barrels,
    defaultId: "lv-bbl-185",
    optional: false,
    hint: "The magazine tube is cut to match the barrel, so length also sets capacity.",
  },
  {
    id: "receiver",
    offers: ["marlin.1895"],
    label: "Receiver",
    section: CORE,
    options: receivers,
    defaultId: "lv-rcv-large",
    optional: false,
    hint: "Frame size, finish and how the magazine is loaded.",
  },
  {
    id: "lever",
    offers: ["marlin.1895"],
    label: "Finger lever",
    section: CORE,
    options: levers,
    defaultId: "lv-lev-big",
    optional: false,
  },
  {
    id: "muzzle",
    offers: ["thread.11/16x24"],
    label: "Muzzle device",
    section: CORE,
    options: muzzles,
    defaultId: null,
    optional: true,
    hint: "Screws onto the 11/16-24 thread of a threaded barrel.",
  },
  {
    id: "forend",
    offers: ["marlin.1895"],
    label: "Forend",
    section: FURN,
    options: forends,
    defaultId: "lv-fe-wood",
    optional: false,
  },
  {
    id: "stock",
    offers: ["marlin.1895"],
    label: "Buttstock",
    section: FURN,
    options: stocks,
    defaultId: "lv-st-pistol",
    optional: false,
  },
  {
    id: "sights",
    offers: ["dovetail"],
    label: "Iron sights",
    section: SIGHTS,
    options: sights,
    defaultId: "lv-si-xs",
    optional: false,
  },
  {
    id: "rail",
    offers: ["marlin.1895"],
    label: "Optic rail",
    section: SIGHTS,
    options: rails,
    defaultId: null,
    optional: true,
    hint: "A receiver rail is fitted automatically with an optic; pick one here to choose which.",
  },
  {
    id: "optic",
    offers: ["picatinny"],
    label: "Optic",
    section: SIGHTS,
    options: optics,
    defaultId: null,
    optional: true,
    hint: "Mounts on a Picatinny rail over the receiver and barrel, fitted with the optic.",
  },
  {
    id: "light",
    offers: ["picatinny", "mlok"],
    label: "Weapon light",
    section: ACCS,
    options: lights,
    defaultId: null,
    optional: true,
    hint: "Bolts to an M-LOK handguard or forend on a short rail section.",
  },
  {
    id: "cuff",
    offers: [],
    label: "Cartridge cuff",
    section: ACCS,
    options: cuffs,
    defaultId: null,
    optional: true,
    hint: "Spare rounds carried on the buttstock.",
  },
  {
    id: "sling",
    offers: [],
    label: "Sling",
    section: ACCS,
    options: slings,
    defaultId: null,
    optional: true,
    hint: "Clips to the sling studs on the barrel band and buttstock.",
  },
  {
    id: "saddleRing",
    offers: [],
    label: "Saddle ring",
    section: ACCS,
    options: rings,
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

const hasMlok = (fe?: Product) =>
  fe?.p?.style === "mlok" || fe?.p?.style === "synth";
const feKind = (fe: Product): lv.ForendStyle =>
  (fe.p?.kind as lv.ForendStyle) ?? "classic";
/** Front end of the forend or handguard (not counting a sight rail extension). */
const hgEndX = (fe: Product) =>
  fe.p?.style === "mlok" ? 2 + (fe.p?.len as number) : lv.forendEnd(feKind(fe));
const barrelOf = (b: Build) => pick(b, "barrel") ?? barrels[1];
const topEject = (b: Build) => pick(b, "receiver")?.p?.frame === "small";
const loftStock = (st?: Product) =>
  !!st && lv.stockShape(st.p?.style as lv.StockStyle) !== null;
/** Sights whose rear sits in the barrel dovetail, where a scout rail goes. */
const barrelRear = (s?: Product) =>
  s?.p?.rear === "buckhorn" || s?.p?.rear === "fiber";
/** Rear sights on the receiver top or wall, in the path of top-ejected cases. */
const receiverRear = (s?: Product) =>
  s?.p?.rear === "xs" || s?.p?.rear === "skinner" || s?.p?.rear === "side";

function blocked(
  build: Build,
  slotId: string,
  product: Product
): string | null {
  const barrel = barrelOf(build);
  const len = barrel.p?.len as number;
  if (slotId === "muzzle" && !barrel.p?.threaded) {
    return "Needs a threaded barrel";
  }
  if (slotId === "light" && !hasMlok(pick(build, "forend"))) {
    return "Needs an M-LOK handguard or forend: the wood forend has nowhere to mount it";
  }
  if (slotId === "cuff" && !loftStock(pick(build, "stock"))) {
    return "Fits a wood or synthetic buttstock, not this stock";
  }
  if (slotId === "forend" && product.p?.style === "mlok") {
    if (hgEndX(product) > lv.bandX(len, !!barrel.p?.half) - 10) {
      return `Too long for the ${len}" barrel's magazine tube`;
    }
  }
  if (slotId === "rail") {
    const top = !!product.p?.top;
    if (!top && topEject(build))
      return "Top ejection: a receiver rail would sit in the path of the empty cases";
    if (top && barrelRear(pick(build, "sights")))
      return "Sits in the barrel's rear sight dovetail: choose receiver or tang sights";
    if (String(product.p?.kind).startsWith("xs") && barrel.p?.profile === "oct")
      return "Does not fit an octagon barrel";
  }
  if (slotId === "optic" && topEject(build)) {
    if (pick(build, "rail")?.p?.kind !== "scout")
      return "Top ejection: needs the scout rail on the barrel";
  }
  if (slotId === "sights") {
    if (topEject(build) && receiverRear(product))
      return "Top ejection: a receiver peep sits in the path of the empty cases";
    if (barrelRear(product) && pick(build, "rail")?.p?.kind === "scout")
      return "The scout rail takes the barrel's rear sight dovetail";
  }
  if (slotId === "barrel") {
    const rail = pick(build, "rail");
    if (product.p?.profile === "oct" && String(rail?.p?.kind).startsWith("xs"))
      return `The ${rail?.name} does not fit an octagon barrel`;
  }
  return null;
}

function reconcile(build: Build): { build: Build; changes: string[] } {
  const changes: string[] = [];
  const picks = { ...build.picks };
  const next = { ...build, picks };

  const fe = pick(next, "forend");
  if (fe && blocked(next, "forend", fe)) {
    picks.forend = "lv-fe-wood";
    changes.push(
      `${fe.name} swapped for the wood forend: it is too long for this barrel.`
    );
  }
  const muzzle = pick(next, "muzzle");
  if (muzzle && !barrelOf(next).p?.threaded) {
    picks.muzzle = null;
    changes.push(`${muzzle.name} removed: this barrel has no muzzle thread.`);
  }
  const light = pick(next, "light");
  if (light && !hasMlok(pick(next, "forend"))) {
    picks.light = null;
    changes.push(`${light.name} removed: the wood forend has no M-LOK slots.`);
  }
  const cuff = pick(next, "cuff");
  if (cuff && !loftStock(pick(next, "stock"))) {
    picks.cuff = null;
    changes.push(
      `${cuff.name} removed: it only fits a wood or synthetic buttstock.`
    );
  }
  // top ejection: receiver peeps give way to the tang sight
  const irons = pick(next, "sights");
  if (irons && topEject(next) && receiverRear(irons)) {
    picks.sights = "lv-si-tang";
    changes.push(
      `${irons.name} swapped for the tang sight: top ejection throws cases through a receiver peep.`
    );
  }
  const rail = pick(next, "rail");
  if (rail && blocked(next, "rail", rail)) {
    picks.rail = null;
    changes.push(
      `${rail.name} removed: ${blocked(next, "rail", rail)?.toLowerCase()}.`
    );
  }
  const optic = pick(next, "optic");
  if (optic && topEject(next) && pick(next, "rail")?.p?.kind !== "scout") {
    if (barrelRear(pick(next, "sights"))) {
      picks.optic = null;
      changes.push(
        `${optic.name} removed: top ejection needs a scout rail, and the barrel sights hold its place.`
      );
    } else {
      picks.rail = "lv-rail-scout";
      changes.push(
        "Scout rail fitted: top ejection rules out a receiver rail."
      );
    }
  }
  return { build: next, changes };
}

/* ------------------------------------------------------------------ */
/* assembly                                                            */
/* ------------------------------------------------------------------ */

const ACTION = "Receiver & action";
const BARREL = "Barrel & magazine";
const LEVERS = "Lever & fire control";
const STOCK = "Forend & stock";
const SIGHT = "Sights";
const ACC = "Accessories";

const snap = (x: number) => Math.round((x - 5) / 10) * 10 + 5;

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

  const barrel = barrelOf(build);
  const rcv = pick(build, "receiver") ?? receivers[0];
  const fe = pick(build, "forend") ?? forends[0];
  const stock = pick(build, "stock") ?? stocks[0];
  const lev = pick(build, "lever") ?? levers[0];
  const irons = pick(build, "sights") ?? sights[0];
  const optic = pick(build, "optic");
  const threaded = !!barrel.p?.threaded;
  const muzzle = threaded ? pick(build, "muzzle") : undefined;
  const mlok = fe.p?.style === "mlok";
  const light = hasMlok(fe) ? pick(build, "light") : undefined;
  const stockStyle = stock.p?.style as lv.StockStyle;
  const shape = lv.stockShape(stockStyle);
  const cuff = shape ? pick(build, "cuff") : undefined;
  const sling = pick(build, "sling");
  const ring = pick(build, "saddleRing");

  const frame = (rcv.p?.frame as lv.Frame) ?? "large";
  const rmat = (rcv.p?.mat as lv.ReceiverMat) ?? "metal";
  const gate = rcv.p?.gate !== false;
  const dx = lv.frameShift(frame);
  const shift: Vec3 = [dx, 0, 0];
  const small = frame === "small";

  const len = barrel.p?.len as number;
  const half = !!barrel.p?.half;
  const profile = (barrel.p?.profile as lv.BarrelProfile) ?? "round";
  const mx = lv.muzzleX(len);
  const band = lv.bandX(len, half);

  /* receiver and action ---------------------------------------------- */
  add(
    "receiver",
    "Receiver",
    ACTION,
    `${rmat === "brass" ? "Brass-finish" : "Flat-sided steel"} receiver: the serialised part. It houses the bolt and lifter, takes the barrel and magazine tube up front and the buttstock behind.${small ? " Empty cases leave through the open top." : ""}`,
    memo(`lever/receiver/${frame}/${rmat}/${gate}`, () =>
      lv.receiver(frame, rmat, gate)
    ),
    [0, 0, 0],
    fromSlot("receiver", rcv)
  );
  add(
    "bolt",
    "Bolt",
    ACTION,
    small
      ? "Exposed on top of the receiver: it slides back when the lever opens to extract the case and flip it out of the top, then chambers a fresh round."
      : "Slides back when the lever opens to extract and eject the case, then pushes a fresh round into the chamber. The knob on the right is for working it by hand.",
    memo(`lever/bolt/${frame}`, () => lv.bolt(frame)),
    [-40, 50, 0]
  );
  add(
    "locking-block",
    "Locking block",
    ACTION,
    "Rises behind the bolt as the lever closes and wedges it shut against the pressure of the shot.",
    memo("lever/lockblock", lv.lockingBlock),
    [-40, -70, -45],
    { at: shift }
  );
  add(
    "ejector",
    "Ejector",
    ACTION,
    small
      ? "Spring-loaded plunger that flips the empty case up and out of the open top."
      : "Spring steel strip on the left wall that flicks the empty case out of the side port.",
    memo("lever/ejector", lv.ejector),
    [40, 52, -50]
  );
  if (gate) {
    add(
      "loading-gate",
      "Loading gate",
      ACTION,
      "Spring-loaded door on the right side: cartridges are pushed through it into the magazine tube.",
      memo(`lever/gate/${frame}`, () => lv.loadingGate(frame)),
      [40, -52, 55]
    );
  }
  add(
    "hammer",
    "Hammer",
    LEVERS,
    "Exposed hammer cocked by the bolt as the lever cycles. Ride it down by thumb, or draw it to half-cock for a safe carry position.",
    memo("lever/hammer", lv.hammer),
    [-60, 58, 0],
    { at: shift }
  );
  add(
    "trigger",
    "Trigger",
    LEVERS,
    "Releases the hammer. It only works with the lever fully closed against the stock.",
    memo("lever/trigger", lv.trigger),
    [0, -62, 0],
    { at: shift }
  );
  const loop = lev.p?.loop as lv.LoopStyle;
  const wrap = (lev.p?.wrap as lv.LoopWrap) ?? "none";
  add(
    "lever",
    "Finger lever",
    LEVERS,
    `Forms the trigger guard and works the action: swing it down and forward to open, back to load and lock.${loop === "large" ? " The big loop leaves room for a gloved hand." : ""}${wrap !== "none" ? " The wrap cushions the fingers." : ""}`,
    memo(`lever/lever/${loop}/${wrap}/${dx}`, () => lv.lever(loop, wrap, dx)),
    [0, -118, 0],
    fromSlot("lever", lev)
  );
  add(
    "lever-pivot-screw",
    "Lever pivot screw",
    LEVERS,
    "The one screw that holds the lever in. Remove it and the lever and bolt come out for cleaning.",
    memo(`lever/pivot/${frame}`, () => lv.leverPivotScrew(frame)),
    [0, -62, 60]
  );

  /* barrel and magazine ---------------------------------------------- */
  add(
    "barrel",
    "Barrel",
    BARREL,
    `${len}" ${profile === "oct" ? "octagon" : "round"} barrel.${threaded ? " Threaded 11/16-24 at the muzzle." : ""} Threads into the front of the receiver.`,
    memo(`lever/barrel/${len}/${threaded}/${!muzzle}/${profile}`, () =>
      lv.barrel(len, threaded, !muzzle, profile)
    ),
    [70, 82, 0],
    fromSlot("barrel", barrel)
  );
  const rounds = lv.tubeCapacity(len, half, frame);
  add(
    "magazine-tube",
    "Magazine tube",
    BARREL,
    `${half ? "Half-length tubular" : "Tubular"} magazine under the barrel, cut to suit the ${len}" barrel: holds about ${rounds} rounds.${gate ? " The plug at the front comes out to unload it." : " Twist the knurled cap and draw out the inner tube, then drop rounds in through the port."}`,
    memo(`lever/tube/${len}/${half}/${!gate}`, () =>
      lv.magazineTube(len, half, !gate)
    ),
    [80, -64, 0]
  );
  add(
    "tube-spring",
    "Magazine spring and follower",
    BARREL,
    "Long coil spring that pushes the follower, and the cartridges in front of it, back into the action one at a time.",
    memo(`lever/spring/${len}/${half}`, () => lv.tubeSpring(len, half)),
    [150, 40, 0]
  );
  add(
    "tube-band",
    "Barrel band",
    BARREL,
    "Steel band that ties the front of the magazine tube to the barrel and carries the front sling stud.",
    memo(`lever/band/${len}/${half}/${profile}`, () =>
      lv.tubeBand(len, half, profile)
    ),
    [190, 0, 0]
  );
  if (muzzle) {
    const style = muzzle.p?.style as lv.MuzzleStyle;
    add(
      "muzzle",
      "Muzzle device",
      BARREL,
      muzzle.blurb,
      memo(`lever/muzzle/${style}`, () => lv.muzzleDevice(style)),
      [150, 82, 0],
      { ...fromSlot("muzzle", muzzle), at: [mx, 0, 0] }
    );
  }

  /* forend and stock ------------------------------------------------- */
  const FE_EX: Vec3 = [20, -150, 0];
  if (mlok) {
    const hgShape = fe.p?.shape as lv.HandguardShape;
    const hl = fe.p?.len as number;
    const ext = !!fe.p?.ext;
    add(
      "forend",
      "Handguard",
      STOCK,
      `Aluminium handguard in place of the wood forend. It wraps the barrel and tube, and its M-LOK slots take lights and rail sections.${ext ? " The top rail carries on over the barrel as a sight base." : ""}`,
      memo(`lever/hg/${hgShape}/${hl}/${ext}`, () =>
        lv.handguardMlok(hgShape, hl, ext)
      ),
      FE_EX,
      fromSlot("forend", fe)
    );
  } else {
    const kind = feKind(fe);
    add(
      "forend",
      "Forend",
      STOCK,
      kind === "synth"
        ? "Black polymer forend around the barrel and magazine tube, with M-LOK slots in its flanks."
        : "Wood forend around the barrel and magazine tube: where the support hand goes.",
      memo(`lever/forend/${kind}`, () => lv.forendWood(kind)),
      FE_EX,
      fromSlot("forend", fe)
    );
    add(
      "forend-cap",
      kind === "carbine" ? "Forend band" : "Forend cap",
      STOCK,
      kind === "carbine"
        ? "Steel band around the front of the forend, held by a spring catch: the carbine's way of keeping the wood on."
        : "Steel cap over the front of the forend. A screw through it into the barrel holds the forend in place.",
      memo(`lever/fecap/${kind}`, () => lv.forendCap(kind)),
      [90, -150, 0]
    );
  }

  const STOCK_EX: Vec3 = [-115, 0, 0];
  if (shape) {
    add(
      "stock",
      "Buttstock",
      STOCK,
      `${stock.name}, held to the tangs by a long through-bolt.`,
      memo(`lever/stock/${stockStyle}`, () => lv.woodStock(stockStyle)),
      STOCK_EX,
      { ...fromSlot("stock", stock), at: shift }
    );
  } else if (stockStyle === "chisel") {
    add(
      "stock",
      "Aluminium stock",
      STOCK,
      "Machined aluminium buttstock bolted to the tangs, skeletonised to keep the weight down.",
      memo("lever/chisel", lv.chiselStock),
      STOCK_EX,
      { ...fromSlot("stock", stock), at: shift }
    );
  } else {
    add(
      "stock-adapter",
      "Stock adapter and grip",
      STOCK,
      "Bolts to the tangs in place of the wood stock and carries an AR-pattern buffer tube and pistol grip.",
      memo("lever/stockadapter", lv.stockAdapter),
      [-60, 0, 0],
      { at: shift }
    );
    add(
      "stock",
      "Collapsible stock",
      STOCK,
      "Polymer stock that slides along the buffer tube to set length of pull, with M-LOK slots on both sides.",
      memo("lever/adjstock", lv.adjustableStock),
      [-150, 0, 0],
      { ...fromSlot("stock", stock), at: shift }
    );
  }
  const padName =
    stockStyle === "crescent"
      ? "Crescent butt plate"
      : stockStyle === "carbine"
        ? "Butt plate"
        : "Recoil pad";
  add(
    "recoil-pad",
    padName,
    STOCK,
    stockStyle === "crescent"
      ? "Curved steel plate whose horns hook over the shoulder, as on rifles of the 1870s."
      : stockStyle === "carbine"
        ? "Flat steel plate that protects the end of the stock."
        : "Thick rubber pad that spreads the .45-70's recoil over the shoulder.",
    memo(`lever/pad/${stockStyle}`, () => lv.recoilPad(stockStyle)),
    [shape || stockStyle === "chisel" ? -170 : -190, 0, 0],
    { at: shift }
  );
  // sling studs: front on the barrel band, rear under the butt
  const rearStud: [number, number] = shape
    ? [-425 + dx, lv.stockBottom(shape, -425) + 2]
    : stockStyle === "chisel"
      ? [-425 + dx, lv.stockBottom("pistol", -425) + 1]
      : [-462 + dx, -104.5];
  const rearTilt = shape || stockStyle === "chisel" ? 18 : 6;
  const frontStud: [number, number] = [band, lv.LV.TUBE_Y - lv.LV.TUBE_R - 1.2];
  add(
    "sling-studs",
    "Sling studs",
    STOCK,
    "Front stud on the barrel band, rear stud in the buttstock: attachment points for a sling.",
    memo(
      `lever/studs/${frontStud.join(",")}/${rearStud.join(",")}/${rearTilt}`,
      () => lv.slingStuds(frontStud, rearStud, rearTilt)
    ),
    [0, -48, 0]
  );

  /* sights ----------------------------------------------------------- */
  const front = irons.p?.front as lv.FrontStyle;
  const rear = irons.p?.rear as string;
  const frontText: Record<lv.FrontStyle, string> = {
    hooded: "Brass bead under a protective hood",
    xs: "Post with a white stripe",
    skinner: "Brass blade",
    blade: "Tall steel blade",
    fiber: "Red fibre-optic light pipe",
  };
  add(
    "front-sight",
    "Front sight",
    SIGHT,
    `${frontText[front]} on a banded ramp near the muzzle.`,
    memo(`lever/front/${len}/${front}/${profile}`, () =>
      lv.frontSight(len, front, profile)
    ),
    [70, 122, 0],
    fromSlot("sights", irons)
  );
  if (rear === "buckhorn" || rear === "fiber") {
    add(
      "rear-sight",
      "Rear sight",
      SIGHT,
      rear === "buckhorn"
        ? "Semi-buckhorn leaf in the barrel dovetail. The stepped ladder behind it sets elevation."
        : "Adjustable notch in the barrel dovetail with a green light pipe either side of it.",
      memo(`lever/rear/${rear}/${profile}`, () =>
        rear === "buckhorn" ? lv.buckhornRear(profile) : lv.fiberRear(profile)
      ),
      [70, 122, 0]
    );
  } else if (rear === "tang") {
    add(
      "rear-sight",
      "Tang sight",
      SIGHT,
      "Aperture on a folding staff screwed to the upper tang. Fold it down when it is not in use.",
      memo("lever/tangsight", lv.tangSight),
      [-60, 100, 0],
      { at: shift }
    );
  } else if (rear === "side") {
    add(
      "rear-sight",
      "Rear sight",
      SIGHT,
      "Peep sight screwed to the left wall of the receiver, its slide reaching over the top.",
      memo("lever/sidepeep", lv.williamsRear),
      [-10, 66, -50],
      { at: shift }
    );
  } else {
    const rs = rear as lv.RearStyle;
    add(
      "rear-sight",
      "Rear sight",
      SIGHT,
      "Aperture on the rear of the receiver. Look through the ring, not at it: the eye centres the front sight by itself.",
      memo(`lever/ghost/${rs}`, () => lv.ghostRingRear(rs)),
      [-10, 66, 0],
      { at: shift }
    );
  }

  /* rail and optic --------------------------------------------------- */
  const railPick = pick(build, "rail");
  const railKind: lv.RailKind | null = railPick
    ? (railPick.p?.kind as lv.RailKind)
    : optic
      ? "generic"
      : null;
  if (railKind) {
    const scout = railKind === "scout";
    add(
      "top-rail",
      scout ? "Scout rail" : "Picatinny rail",
      ACC,
      scout
        ? "Picatinny rail clamped to the barrel ahead of the receiver, for a forward-mounted optic."
        : "Picatinny rail screwed to the top of the receiver and running out over the barrel, so an optic can mount ahead of the hammer.",
      memo(`lever/rail/${railKind}/${profile}`, () =>
        lv.topRail(railKind, profile)
      ),
      scout ? [70, 140, 0] : [0, 98, 0],
      railPick ? fromSlot("rail", railPick) : {}
    );
  }
  if (optic && railKind) {
    const R = lv.RAILS[railKind];
    const m = accessory(optic.p?.model as string);
    // a magnified optic sits further back for eye relief
    const want =
      railKind === "scout"
        ? 115
        : optic.tags?.includes("magnified")
          ? -75
          : -40;
    const seat = snap(want);
    const lo = Math.ceil((R.x0 - m.span[0] - seat) / 10);
    const hi = Math.floor((R.x1 - m.span[1] - seat) / 10);
    const min = Math.min(lo, 0);
    const max = Math.max(hi, 0);
    const steps = Math.max(min, Math.min(max, build.offsets.optic ?? 0));
    add(
      "optic",
      "Optic",
      ACC,
      optic.blurb,
      m.geo,
      railKind === "scout" ? [70, 200, 0] : [0, 160, 0],
      {
        ...fromSlot("optic", optic),
        at: [seat + steps * 10, R.top, 0],
        travel: { min, max },
        emitters: m.emitters,
      }
    );
  }

  /* light ------------------------------------------------------------ */
  const end = hgEndX(fe);
  const sideOf = (x: number): { y: number; z: number } =>
    mlok ? { y: lv.LV.HG_Y, z: lv.LV.HG_SIDE } : lv.forendSide(feKind(fe), x);
  if (light) {
    const m = accessory(light.p?.model as string);
    const seat = snap(end - 72);
    const lo = Math.ceil((40 - m.span[0] - seat) / 10);
    const hi = Math.floor((end - 30 - m.span[1] - seat) / 10);
    const min = Math.min(lo, 0);
    const max = Math.max(hi, 0);
    const steps = Math.max(min, Math.min(max, build.offsets.light ?? 0));
    const x = seat + steps * 10;
    const s = sideOf(x);
    add(
      "light-rail",
      "M-LOK rail section",
      ACC,
      "Short Picatinny section bolted into the M-LOK slots for the light to clamp to.",
      memo("lever/mlokrail/5", () => lv.mlokRail(5)),
      [FE_EX[0], FE_EX[1], 45],
      { at: [x, s.y, s.z], roll: 90 }
    );
    add(
      "light",
      "Weapon light",
      ACC,
      light.blurb,
      m.geo,
      [FE_EX[0], FE_EX[1], 100],
      {
        ...fromSlot("light", light),
        at: [x, s.y, s.z + lv.MLOK_RAIL_H],
        roll: 90,
        travel: { min, max },
        emitters: m.emitters,
      }
    );
  }

  /* cartridge cuff --------------------------------------------------- */
  if (cuff && shape) {
    const mat = cuff.p?.mat as "bakelite" | "polymer";
    const n = (cuff.p?.rounds as number) ?? 6;
    add(
      "cuff",
      "Cartridge cuff",
      ACC,
      cuff.blurb,
      memo(`lever/cuff/${shape}/${mat}/${n}`, () => lv.cuff(shape, mat, n)),
      [STOCK_EX[0], 0, 70],
      { ...fromSlot("cuff", cuff), at: shift }
    );
    add(
      "cuff-rounds",
      "Spare cartridges",
      ACC,
      `${n} .45-70 Government rounds riding in the cuff's loops, ready to thumb into the magazine.`,
      memo(`lever/cuffrounds/${shape}/${n}`, () => lv.cuffCartridges(shape, n)),
      [STOCK_EX[0], 0, 120],
      { at: shift }
    );
  }

  /* sling and saddle ring -------------------------------------------- */
  if (sling) {
    const style = sling.p?.style as lv.SlingStyle;
    const fEye = lv.studEye(frontStud[0], frontStud[1], 0);
    const rEye = lv.studEye(rearStud[0], rearStud[1], rearTilt);
    add(
      "sling",
      "Sling",
      ACC,
      sling.blurb,
      memo(`lever/sling/${style}/${fEye.join(",")}/${rEye.join(",")}`, () =>
        lv.sling(fEye, rEye, style)
      ),
      [0, -200, 0],
      fromSlot("sling", sling)
    );
  }
  if (ring) {
    const mat = ring.p?.mat === "brass" ? "brass" : "metal";
    add(
      "saddle-ring",
      "Saddle ring",
      ACC,
      ring.blurb,
      memo(`lever/ring/${frame}/${mat}`, () => lv.saddleRing(frame, mat)),
      [0, -20, -70],
      fromSlot("saddleRing", ring)
    );
  }

  /* anchors ---------------------------------------------------------- */
  const lightX = end - 70;
  const ls = sideOf(lightX);
  const anchors: Record<string, Vec3> = {
    barrel: [mx - 120, 16, 0],
    receiver: [-100, 0, lv.recHalf(frame) + 8],
    lever: [-225 + dx, -110, 10],
    muzzle: [mx + 10, 0, 16],
    forend: [130, -38, 12],
    stock: [-390 + dx, 0, 22],
    sights: [lv.frontSightX(len), 26, 0],
    rail: railKind === "scout" ? [115, 30, 0] : [-40, 32, 0],
    optic: railKind === "scout" ? [115, 50, 0] : [-40, 40, 0],
    light: [lightX, ls.y, ls.z + 12],
    cuff: [-404 + dx, -60, 34],
    sling: [-20, -130, 12],
    saddleRing: [-186 + dx, -30, -lv.recHalf(frame) - 10],
  };

  /* notes ------------------------------------------------------------ */
  if (muzzle?.tags?.includes("nfa")) {
    notes.push({
      level: "warn",
      text: "Suppressors are NFA items: they transfer through a licensed dealer with ATF approval, and are not legal in every state.",
    });
    if (!optic) {
      notes.push({
        level: "info",
        text: "The suppressor stands taller than the front sight, so the irons are hard to use with it fitted. An optic on the rail clears it.",
      });
    }
  }
  if (threaded) {
    notes.push({
      level: "info",
      text: "Threaded barrels are restricted in some states. Check local law before ordering.",
    });
  }
  if (stockStyle === "adjustable") {
    notes.push({
      level: "info",
      text: "Some states restrict telescoping stocks on rifles. Check local law before ordering the collapsible stock.",
    });
  }
  notes.push({
    level: "info",
    text: `The ${half ? "half-length " : ""}tube under the ${len}" barrel holds about ${rounds} ${small ? "pistol-cartridge" : ".45-70"} rounds. Use flat-nose or soft polymer-tipped bullets: in a tube magazine each bullet rests against the primer of the round ahead.`,
  });

  return { parts, notes, anchors };
}

export const LEVER: PlatformDef = {
  id: "lever",
  name: "Lever-action rifle",
  short: "Lever action",
  blurb:
    "Big-bore .45-70 lever gun in the Marlin 1895 pattern: side ejection, tube magazine, and room for modern rails.",
  slots,
  finishZones: [
    {
      id: "metal",
      label: "Metalwork",
      options: ["blued", "matteblue", "stainless", "marine", "black"],
      defaultId: "blued",
    },
    {
      id: "furniture",
      label: "Stock & forend",
      options: ["walnut", "darkwalnut", "laminate", "greylam", "black"],
      defaultId: "walnut",
    },
  ],
  groups: [ACTION, BARREL, LEVERS, STOCK, SIGHT, ACC],
  base: {
    label: "Receiver and action parts",
    detail:
      "Receiver, bolt, locking block, carrier, ejector, hammer, trigger and springs",
    price: 650,
  },
  blocked,
  reconcile,
  assemble,
};
