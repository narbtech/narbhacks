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
      p: { len: 18.5, lengthIn: 18.5, style: "plain" },
    },
    {
      id: "sg-bbl-20hs",
      brand: "Mossberg",
      name: '20" Cylinder Bore barrel with heat shield',
      price: 240,
      blurb:
        "Longer defensive barrel under a perforated shield that keeps the support hand off hot steel; long enough for an extended tube.",
      p: { len: 20, lengthIn: 20, style: "shield" },
    },
    {
      id: "sg-bbl-28vr",
      requires: ["moss500", "choke.accu"],
      brand: "Mossberg",
      name: '28" Vent Rib Accu-Choke barrel',
      price: 270,
      blurb:
        "Field barrel for birds and clays: a ventilated sighting rib and interchangeable choke tubes.",
      p: { len: 28, lengthIn: 28, style: "vent" },
    },
    {
      id: "sx-moss-500-bbl-20-vr",
      requires: ["moss500", "choke.accu"],
      brand: "Mossberg",
      name: "Mossberg 500 12 gauge all-purpose barrel, 20 in vent rib, Accu-Choke",
      price: 250,
      blurb:
        "Short ribbed barrel with choke threads: handy in the woods and still quick on birds.",
      p: { len: 20, lengthIn: 20, style: "vent" },
    },
    {
      id: "sx-moss-500-bbl-24-slug",
      brand: "Mossberg",
      name: "Mossberg 500 12 gauge slug barrel, rifle sights, 24 in",
      price: 200,
      blurb:
        "Smooth cylinder-bore slug barrel that comes with an adjustable rifle rear sight and a ramp front.",
      p: { len: 24, lengthIn: 24, style: "slug" },
    },
    {
      id: "sx-moss-500-bbl-24-slugster",
      brand: "Mossberg",
      name: "Mossberg 500 12 gauge Slugster barrel, cantilever mount, 24 in",
      price: 260,
      blurb:
        "Fully rifled slug barrel with a scope rail cantilevered back over the receiver, so the optic stays with the barrel.",
      p: { len: 24, lengthIn: 24, style: "cantilever" },
    },
    {
      id: "sg-bbl-14",
      regulatory: ["nfa.short-barrel"],
      brand: "Factory",
      name: '14" cylinder bore barrel',
      price: 190,
      blurb:
        "The short barrel of pistol-grip-only 'firearm' models; with a shoulder stock it makes a short-barreled shotgun.",
      p: { len: 14, lengthIn: 14, style: "plain" },
    },
    {
      id: "sg-bbl-185hs",
      brand: "Factory",
      name: '18.5" cylinder bore barrel with heat shield',
      price: 220,
      blurb: "Security-length barrel under a perforated heat shield.",
      p: { len: 18.5, lengthIn: 18.5, style: "shield" },
    },
    {
      id: "sg-bbl-22vr",
      requires: ["moss500", "choke.accu"],
      brand: "Factory",
      name: '22" vent rib barrel, choke threaded',
      price: 250,
      blurb:
        "Short field barrel with a rib and choke threads for brush and youth guns.",
      p: { len: 22, lengthIn: 22, style: "vent" },
    },
    {
      id: "sg-bbl-24tk",
      requires: ["moss500", "choke.accu"],
      brand: "Factory",
      name: '24" turkey barrel, vent rib with fibre-optic sight',
      price: 260,
      blurb:
        "Turkey barrel: a short rib with a fibre-optic mid sight, threaded for a tight turkey choke.",
      p: { len: 24, lengthIn: 24, style: "turkey" },
    },
    {
      id: "sg-bbl-26vr",
      requires: ["moss500", "choke.accu"],
      brand: "Factory",
      name: '26" vent rib field barrel',
      price: 260,
      blurb: "All-round field length for upland birds and the skeet field.",
      p: { len: 26, lengthIn: 26, style: "vent" },
    },
    {
      id: "sg-bbl-30vr",
      requires: ["moss500", "choke.accu"],
      brand: "Factory",
      name: '30" vent rib field barrel',
      price: 280,
      blurb: "Long sighting plane and smooth swing for waterfowl and trap.",
      p: { len: 30, lengthIn: 30, style: "vent" },
    },
  ],
  { category: "barrel", requires: ["moss500"] }
);

const tubes: Product[] = [
  ...tag(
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
      {
        id: "sg-tube-4",
        brand: "Factory",
        name: "4-shot magazine tube",
        price: 40,
        blurb: "Short tube for 14-inch barrels; ends just behind the muzzle.",
        p: { rounds: 4, ext: false },
      },
      {
        id: "sg-tube-6",
        brand: "Factory",
        name: "6-shot magazine tube",
        price: 50,
        blurb: "One-piece tube one shell longer than standard.",
        p: { rounds: 6, ext: false },
      },
      {
        id: "sg-tube-7",
        brand: "Factory",
        name: "7-shot magazine tube",
        price: 60,
        blurb: "Long one-piece tube clamped to the barrel near the muzzle.",
        p: { rounds: 7, ext: true },
      },
      {
        id: "sg-tube-9",
        brand: "Factory",
        name: "9-shot magazine tube",
        price: 75,
        blurb: "Full-length tube for 22-inch and longer barrels.",
        p: { rounds: 9, ext: true },
      },
    ],
    { category: "magazine", requires: ["moss500"] }
  ),
  ...tag(
    [
      {
        id: "sx-vang-comp-ext-870",
        requires: ["rem870"],
        brand: "Vang Comp Systems",
        name: "Vang Comp Systems +1 magazine extension for Remington 12 gauge",
        price: 70,
        blurb:
          "Screws onto the end of the factory tube in place of the cap to add a shell, with its own spring and follower.",
        p: { rounds: 6, extMat: "black" },
      },
      {
        id: "sx-vang-comp-ext-590",
        brand: "Vang Comp Systems",
        name: "Vang Comp Systems 2-round magazine extension for Mossberg 590",
        price: 80,
        blurb: "Two-shell tube extension that couples to the factory tube.",
        p: { rounds: 7, extMat: "black" },
      },
      {
        id: "sx-nordic-ext-plus1",
        brand: "Nordic Components",
        name: "Nordic Components 12 gauge magazine tube extension kit, +1 round",
        price: 50,
        blurb: "Compact one-shell extension kit in matte black.",
        p: { rounds: 6, extMat: "steel" },
      },
      {
        id: "sx-carlsons-m4-ext-7",
        brand: "Carlson's",
        name: "Carlson's magazine extension for Benelli M4, 7 shot, blued steel",
        price: 90,
        blurb:
          "Blued steel extension that brings an M4-type tube to seven shells.",
        p: { rounds: 7, extMat: "blued" },
      },
      {
        id: "sx-black-river-m4-ext",
        brand: "Black River Manufacturing",
        name: "Black River Manufacturing Benelli M4 extended magazine tube",
        price: 120,
        blurb:
          "Anodised aluminium extended tube for the M4-type semi-automatic.",
        p: { rounds: 7, extMat: "aluminum" },
      },
    ],
    { category: "magazine.accessory", requires: ["moss500"] }
  ),
];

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
    {
      id: "sx-magpul-moe-forend-870",
      requires: ["rem870"],
      brand: "Magpul",
      name: "Magpul MOE M-LOK forend for Remington 870",
      price: 40,
      blurb:
        "Longer M-LOK pump forend with hand stops at both ends, so the hand cannot slip off the front or onto the receiver.",
      tags: ["mlok"],
      p: { action: "pump", style: "moe870" },
    },
    {
      id: "sg-fe-dsf",
      brand: "SureFire",
      name: "DSF-500/590 Dedicated Shotgun Forend WeaponLight",
      price: 400,
      blurb:
        "Pump forend with a weapon light built into its nose and pressure switches under each hand.",
      p: { action: "pump", style: "dsf" },
    },
    {
      id: "sg-fe-hogue",
      brand: "Hogue",
      name: "OverMolded forend, Mossberg 500",
      price: 35,
      blurb: "Soft rubber pump forend with finger ridges.",
      p: { action: "pump", style: "hogue" },
    },
    {
      id: "sg-fe-ribbed",
      brand: "Factory",
      name: "Synthetic ribbed pump forend",
      price: 30,
      blurb: "Plain factory pump forend with wide grip grooves.",
      p: { action: "pump", style: "ribbed" },
    },
    {
      id: "sg-fe-m4",
      brand: "Factory",
      name: "M4-style ventilated forend",
      price: 120,
      blurb:
        "Slab-sided semi-automatic forend in the Benelli M4 manner, vented along both sides.",
      p: { action: "semi", style: "m4" },
    },
    {
      id: "sg-fe-semiwood",
      brand: "Factory",
      name: "Walnut semi-automatic forend",
      price: 110,
      blurb:
        "Rounded walnut forend over the gas system of a field semi-automatic.",
      tags: ["wood"],
      p: { action: "semi", style: "semiwood" },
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
      regulatory: ["stock.folding-or-telescoping"],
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
    {
      id: "sx-magpul-sga-870-set",
      requires: ["rem870"],
      brand: "Magpul",
      name: "Magpul SGA stock and MOE M-LOK forend set for Remington 870",
      price: 150,
      blurb:
        "The SGA buttstock sold together with a matching M-LOK forend; the stock is shown here.",
      p: { style: "sga" },
    },
    {
      id: "sx-mesa-urbino-870",
      requires: ["rem870"],
      brand: "Mesa Tactical",
      name: "Mesa Tactical Urbino tactical stock for Remington 870",
      price: 160,
      blurb:
        "Short fixed stock with an integral pistol grip and a skeletonised butt.",
      p: { style: "urbino" },
    },
    {
      id: "sx-mesa-leo-gen2-870",
      requires: ["rem870"],
      regulatory: ["stock.folding-or-telescoping"],
      brand: "Mesa Tactical",
      name: "Mesa Tactical LEO Gen II stock kit for Remington 870",
      price: 230,
      blurb:
        "Machined adapter with an AR pistol grip and a telescoping stock, for the 870 receiver.",
      p: { style: "leo" },
    },
    {
      id: "sx-hogue-overmolded-moss500",
      brand: "Hogue",
      name: "Hogue OverMolded shotgun stock, 12 in length of pull, Mossberg 500",
      price: 70,
      blurb:
        "Short, soft rubber-overmoulded field stock for smaller shooters or heavy clothing.",
      p: { style: "hogue" },
    },
    {
      id: "sx-pwarms-m4-collapsible",
      regulatory: ["stock.folding-or-telescoping"],
      brand: "PW Arms",
      name: "PW Arms M4 Tactical adjustable collapsible stock kit",
      price: 180,
      blurb:
        "Skeletal three-position collapsible stock with a pistol grip, in the M4 shotgun style.",
      p: { style: "m4tele" },
    },
    {
      id: "sg-st-cruiser",
      brand: "Factory",
      name: "Pistol-grip-only cruiser grip",
      price: 35,
      blurb:
        "A pistol grip and no shoulder stock: compact for storage, but hard to shoot well.",
      p: { style: "cruiser" },
    },
    {
      id: "sg-st-youth",
      brand: "Factory",
      name: "Youth / compact synthetic stock, 13 in length of pull",
      price: 60,
      blurb: "Field stock shortened for younger or smaller shooters.",
      p: { style: "youth" },
    },
    {
      id: "sg-st-thumbhole",
      brand: "Factory",
      name: "Thumbhole turkey stock",
      price: 120,
      blurb:
        "Raised comb and a thumbhole grip that hold the head and hand steady for a long aimed shot.",
      p: { style: "thumbhole" },
    },
    {
      id: "sg-st-sporting",
      brand: "Factory",
      name: "Adjustable-comb sporting stock",
      price: 150,
      blurb:
        "Field stock with a comb that raises on posts to line the eye up with the rib.",
      p: { style: "sporting" },
    },
    {
      id: "sg-st-m4fixed",
      brand: "Factory",
      name: "M4-style fixed pistol-grip stock",
      price: 140,
      blurb:
        "Full-length fixed stock with an integral pistol grip and raised comb.",
      p: { style: "m4fixed" },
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
    {
      id: "sx-xs-bigdot-ventrib",
      brand: "XS Sights",
      name: "XS Sights Big Dot shotgun bead, vent rib barrel",
      price: 60,
      blurb:
        "Oversized white front dot that replaces the bead on a ribbed barrel.",
      p: { kind: "bigdot", rib: true },
    },
    {
      id: "sx-xs-bigdot-plain",
      brand: "XS Sights",
      name: "XS Sights Big Dot tritium shotgun sight, bead on plain barrel",
      price: 70,
      blurb:
        "Oversized dot with a tritium centre for a plain, unribbed barrel.",
      p: { kind: "bigdot", rib: false },
    },
    {
      id: "sx-xs-shotrail-moss",
      brand: "XS Sights",
      name: "XS Sights ShotRail ghost ring with Big Dot for Mossberg",
      price: 170,
      blurb:
        "Receiver rail with a ghost ring at its rear end and a Big Dot front, with room on the rail for an optic.",
      p: { kind: "shotrail" },
    },
  ],
  { category: "sight.iron", requires: ["moss500"] }
);

const optics = RIFLE_OPTICS.filter((o) => o.tags?.includes("dot"));
const MICRO_DOTS = new Set(["op-t2", "op-403b"]);

const mounts: Product[] = tag(
  [
    {
      id: "sg-om-rail",
      brand: "Factory",
      name: "Short receiver Picatinny rail",
      price: 35,
      blurb:
        "Short rail screwed to the receiver top through the factory holes.",
      p: { kind: "short" },
    },
    {
      id: "sg-om-fullrail",
      brand: "Factory",
      name: "Full-length receiver Picatinny rail",
      price: 50,
      blurb:
        "Rail along the whole receiver top, with room for an optic and a magnifier or light.",
      p: { kind: "full" },
    },
    {
      id: "sg-om-plate",
      category: "optic.mount",
      requires: ["moss500"],
      brand: "Factory",
      name: "Receiver plate for Aimpoint Micro-footprint dots",
      price: 60,
      blurb:
        "Low plate that seats a micro dot right on the receiver, as low over the bore as it can go.",
      p: { kind: "plate" },
    },
  ],
  { category: "optic.mount", requires: ["moss500"] }
);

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
      p: { kind: "sureshell", n: 6 },
    },
    {
      id: "sg-sc-card",
      requires: [],
      brand: "Esstac",
      name: "Shotgun card, 6 shells",
      price: 30,
      blurb:
        "Elastic shell loops on a hook-and-loop card that presses onto a loop panel on the receiver; swap a loaded card in seconds.",
      p: { kind: "card", n: 6 },
    },
    {
      id: "sg-sc-sureshell4",
      brand: "Mesa Tactical",
      name: "SureShell aluminium carrier, 4 shells",
      price: 65,
      blurb: "Four-shell version of the bolt-on aluminium side saddle.",
      p: { kind: "sureshell", n: 4 },
    },
    {
      id: "sg-sc-tacstar",
      brand: "TacStar",
      name: "SideSaddle, 6 shells",
      price: 50,
      blurb: "Moulded polymer side saddle with a friction cup for each shell.",
      p: { kind: "tacstar", n: 6 },
    },
  ],
  { category: "shell.carrier", requires: ["moss500"] }
);

const chokes: Product[] = tag(
  [
    {
      id: "sx-moss-accu-choke-full",
      brand: "Mossberg",
      name: "Mossberg 12 gauge Accu-Choke tube, Full",
      price: 25,
      blurb: "Factory full choke that sits flush with the muzzle.",
      p: { style: "flush", mat: "steelBright" },
    },
    {
      id: "sx-carlsons-moss500-coyote",
      brand: "Carlson's",
      name: "Carlson's Mossberg 500 12 gauge Coyote choke tube",
      price: 50,
      blurb:
        "Extended, ported choke tuned for buckshot and BB loads on predators.",
      p: { style: "ported", mat: "black" },
    },
    {
      id: "sx-carlsons-moss500-buckshot",
      brand: "Carlson's",
      name: "Carlson's 12 gauge buckshot choke tube, Mossberg 500 / Browning Invector",
      price: 45,
      blurb: "Extended choke that keeps buckshot patterns tight.",
      p: { style: "extended", mat: "steel" },
    },
    {
      id: "sg-ck-ext",
      brand: "Factory",
      name: "Extended choke tube, improved cylinder",
      price: 35,
      blurb: "Knurled extended choke that changes by hand, no wrench needed.",
      p: { style: "extended", mat: "steelBright" },
    },
    {
      id: "sg-ck-ported",
      brand: "Factory",
      name: "Ported extended choke tube, modified",
      price: 45,
      blurb:
        "Extended choke with ports that bleed gas upward to soften muzzle rise.",
      p: { style: "ported", mat: "steelBright" },
    },
    {
      id: "sg-ck-turkey",
      brand: "Factory",
      name: "Turkey extra-full choke tube",
      price: 55,
      blurb:
        "Long, very tight ported choke for dense patterns on a turkey's head and neck.",
      p: { style: "turkey", mat: "black" },
    },
  ],
  { category: "muzzle.device", requires: ["choke.accu"] }
);

const slings: Product[] = tag(
  [
    {
      id: "sg-sl-ms1",
      brand: "Magpul",
      name: "MS1 Sling",
      price: 50,
      blurb: "Two-point padded sling with a quick-adjust slider.",
      p: { kind: "ms1" },
    },
    {
      id: "sg-sl-vickers",
      brand: "Blue Force Gear",
      name: "Vickers Combat Applications Sling",
      price: 55,
      blurb:
        "Two-point sling that cinches tight or loosens with one pull of its tab.",
      p: { kind: "vickers" },
    },
    {
      id: "sg-sl-leather",
      brand: "Factory",
      name: "Leather carry sling",
      price: 45,
      blurb: "Plain leather carry strap with a brass buckle for a field gun.",
      p: { kind: "leather" },
    },
  ],
  { category: "sling", requires: [] }
);

const safeties: Product[] = tag(
  [
    {
      id: "sg-sf-big",
      brand: "Factory",
      name: "Oversized aluminium tang safety",
      price: 30,
      blurb:
        "Taller, wider safety button that is easier to find with a gloved thumb.",
      p: { kind: "big" },
    },
    {
      id: "sg-sf-red",
      brand: "Factory",
      name: "Oversized tang safety, red-anodised",
      price: 35,
      blurb: "Oversized button anodised red so its position shows at a glance.",
      p: { kind: "red" },
    },
  ],
  { category: "action.part", requires: ["moss500"] }
);

const handles: Product[] = tag(
  [
    {
      id: "sg-ch-big",
      brand: "Factory",
      name: "Oversized bolt handle",
      price: 40,
      blurb:
        "Larger knob for the semi-automatic's bolt, easier to grab in a hurry.",
      p: { kind: "big" },
    },
    {
      id: "sg-ch-red",
      brand: "Factory",
      name: "Oversized bolt handle, red-anodised",
      price: 45,
      blurb: "Oversized bolt handle in red anodised aluminium.",
      p: { kind: "red" },
    },
  ],
  { category: "action.part", requires: ["moss500"] }
);

const releases: Product[] = tag(
  [
    {
      id: "sg-br-big",
      brand: "Factory",
      name: "Oversized bolt release button",
      price: 30,
      blurb:
        "Bigger bolt release that drops the bolt on a fresh shell without hunting for it.",
      p: { big: true },
    },
  ],
  { category: "action.part", requires: ["moss500"] }
);

const followers: Product[] = tag(
  [
    {
      id: "sg-fo-hivis",
      brand: "Factory",
      name: "High-visibility follower",
      price: 15,
      blurb:
        "Brightly coloured follower that shows at the loading port when the tube is empty.",
      p: { mat: "redAnodized", long: false },
    },
    {
      id: "sg-fo-antitilt",
      brand: "Factory",
      name: "Stainless anti-tilt follower",
      price: 20,
      blurb:
        "Longer follower that cannot cock sideways in the tube and jam the spring.",
      p: { mat: "stainless", long: true },
    },
  ],
  { category: "magazine.accessory", requires: ["moss500"] }
);

const CORE = "Core parts";
const SIGHTS = "Optics & sights";
const ACCS = "Accessories";
const CONTROLS = "Controls";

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
    hint: "Holds the shells under the barrel; a longer tube needs a barrel at least as long.",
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
    id: "choke",
    offers: ["choke.accu"],
    label: "Choke tube",
    section: CORE,
    options: chokes,
    defaultId: null,
    optional: true,
    hint: "Screws into the muzzle of a choke-threaded barrel. Empty keeps the factory flush tube.",
  },
  {
    id: "follower",
    offers: ["moss500"],
    label: "Follower",
    section: CORE,
    options: followers,
    defaultId: null,
    optional: true,
    hint: "Empty keeps the factory aluminium follower.",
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
    id: "opticMount",
    offers: ["moss500"],
    label: "Optic mount",
    section: SIGHTS,
    options: mounts,
    defaultId: null,
    optional: true,
    hint: "Empty fits the short rail when an optic is chosen.",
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
  {
    id: "sling",
    offers: [],
    label: "Sling",
    section: ACCS,
    options: slings,
    defaultId: null,
    optional: true,
  },
  {
    id: "safety",
    offers: ["moss500"],
    label: "Safety button",
    section: CONTROLS,
    options: safeties,
    defaultId: null,
    optional: true,
    hint: "Empty keeps the factory polymer tang safety.",
  },
  {
    id: "chargingHandle",
    offers: ["moss500"],
    label: "Bolt handle",
    section: CONTROLS,
    options: handles,
    defaultId: null,
    optional: true,
    hint: "Semi-automatic only. Empty keeps the factory handle.",
  },
  {
    id: "boltRelease",
    offers: ["moss500"],
    label: "Bolt release",
    section: CONTROLS,
    options: releases,
    defaultId: null,
    optional: true,
    hint: "Semi-automatic only. Empty keeps the factory button.",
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
const barrelLen = (b?: Product) =>
  (b?.p?.lengthIn as number | undefined) ??
  (b?.p?.len as number | undefined) ??
  18.5;
const barrelStyle = (b?: Product) =>
  (b?.p?.style as sg.BarrelStyle | undefined) ?? "plain";
const rounds = (t?: Product) => (t?.p?.rounds as number | undefined) ?? 5;
const isSemi = (fe?: Product) => fe?.p?.action === "semi";

function tubeFit(barrel: Product | undefined, tube: Product): string | null {
  const te = sg.tubeEnd(rounds(tube));
  if (te + 10 > sg.muzzleX(barrelLen(barrel))) {
    return `Runs past the ${barrelLen(barrel)}" barrel's muzzle; needs a longer barrel`;
  }
  return null;
}

function forendFit(tube: Product | undefined, fe: Product): string | null {
  if (isSemi(fe)) return null;
  const te = sg.tubeEnd(rounds(tube));
  const [, x1] = sg.forendX(fe.p?.style as sg.ForendStyle);
  if (x1 > te - 32) {
    return `Too long for the ${rounds(tube)}-shot tube: it would run into the barrel lug`;
  }
  return null;
}

function sightFit(barrel: Product | undefined, s: Product): string | null {
  const style = barrelStyle(barrel);
  const kind = s.p?.kind;
  if (style === "slug" || style === "cantilever") {
    return kind === "rifle" ? null : "This barrel is sold with rifle sights";
  }
  const rib = sg.hasRib(style);
  if (kind === "rifle" && style === "shield") {
    return "The heat shield covers the barrel where the rear leaf mounts";
  }
  if (kind === "rifle" && rib) {
    return "Rifle sights need a plain barrel; the vent rib takes a bead";
  }
  if ((kind === "ghost" || kind === "shotrail") && rib) {
    return "The front blade needs a plain barrel without a rib";
  }
  if (kind === "bigdot" && s.p?.rib && !rib) {
    return "Made for a vent-rib barrel";
  }
  if (kind === "bigdot" && !s.p?.rib && rib) {
    return "Made for a plain barrel; use the vent-rib version";
  }
  return null;
}

function chokeFit(barrel: Product | undefined): string | null {
  const style = barrelStyle(barrel);
  if (sg.hasRib(style)) return null;
  if (style === "cantilever") return "A rifled slug barrel takes no choke";
  return "Fixed cylinder bore: this barrel is not threaded for choke tubes";
}

function mountFit(build: Build, mount: Product): string | null {
  if (barrelStyle(pick(build, "barrel")) === "cantilever") {
    return "The cantilever barrel carries its own scope rail";
  }
  const kind = pick(build, "sights")?.p?.kind;
  if (kind === "shotrail") return "The XS ShotRail is already a rail";
  if (mount.p?.kind === "full" && kind === "ghost") {
    return "The ghost ring rear sits where the full rail runs";
  }
  const optic = pick(build, "optic");
  if (mount.p?.kind === "plate" && optic && !MICRO_DOTS.has(optic.id)) {
    return `The ${optic.name} needs a Picatinny rail`;
  }
  return null;
}

function blocked(
  build: Build,
  slotId: string,
  product: Product
): string | null {
  const barrel = pick(build, "barrel");
  const fe = pick(build, "forend");
  if (slotId === "tube") return tubeFit(barrel, product);
  if (slotId === "forend") return forendFit(pick(build, "tube"), product);
  if (slotId === "sights") {
    const r = sightFit(barrel, product);
    if (r) return r;
    if (
      product.p?.kind === "ghost" &&
      pick(build, "opticMount")?.p?.kind === "full"
    ) {
      return "The full-length rail covers the receiver where the rear sight goes";
    }
    return null;
  }
  if (slotId === "choke") return chokeFit(barrel);
  if (slotId === "opticMount") return mountFit(build, product);
  if (
    slotId === "optic" &&
    pick(build, "opticMount")?.p?.kind === "plate" &&
    !MICRO_DOTS.has(product.id)
  ) {
    return "Only Aimpoint Micro-footprint dots fit the receiver plate";
  }
  if (slotId === "light" && !fe?.tags?.includes("mlok")) {
    return "Needs an M-LOK forend to mount on";
  }
  if (
    (slotId === "chargingHandle" || slotId === "boltRelease") &&
    !isSemi(fe)
  ) {
    return "Pump guns have no bolt handle or release: the forend works the action";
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
    // the longest tube that still fits, preferring one-piece factory tubes
    const best = tubes
      .filter((t) => !t.p?.extMat && !tubeFit(barrel, t))
      .sort((a, b) => rounds(b) - rounds(a))[0];
    if (best) {
      picks.tube = best.id;
      changes.push(
        `Magazine tube changed to the ${best.name} to suit the ${barrelLen(barrel)}" barrel.`
      );
    }
  }
  const fe = pick(next, "forend");
  if (fe && forendFit(pick(next, "tube"), fe)) {
    picks.forend = forends[0].id;
    changes.push(
      `Forend changed to the ${forends[0].name}: ${forendFit(pick(next, "tube"), fe)}.`
    );
  }
  const s = pick(next, "sights");
  if (s && sightFit(barrel, s)) {
    const style = barrelStyle(barrel);
    const to =
      style === "slug" || style === "cantilever" ? sights[2] : sights[0];
    picks.sights = to.id;
    changes.push(`Sights changed to the ${to.name}: ${sightFit(barrel, s)}.`);
  }
  if (pick(next, "choke") && chokeFit(barrel)) {
    picks.choke = null;
    changes.push(`Choke tube removed: ${chokeFit(barrel)}.`);
  }
  const mount = pick(next, "opticMount");
  if (mount && mountFit(next, mount)) {
    picks.opticMount = null;
    changes.push(`Optic mount removed: ${mountFit(next, mount)}.`);
  }
  const light = pick(next, "light");
  if (light && !pick(next, "forend")?.tags?.includes("mlok")) {
    picks.light = null;
    changes.push("Weapon light removed: it needs an M-LOK forend to mount on.");
  }
  if (!isSemi(pick(next, "forend"))) {
    for (const slot of ["chargingHandle", "boltRelease"]) {
      if (picks[slot]) {
        picks[slot] = null;
        changes.push(
          "Semi-automatic bolt parts removed: a pump gun has no bolt handle or release."
        );
      }
    }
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
  const choke = pick(build, "choke");
  const mount = pick(build, "opticMount");

  const len = barrelLen(barrel);
  const bStyle = barrelStyle(barrel);
  const nRounds = rounds(tube);
  const te = sg.tubeEnd(nRounds);
  const extMat = (tube.p?.extMat as MatKey | undefined) ?? null;
  const action = (fe.p?.action as sg.Action) ?? "pump";
  const semi = action === "semi";
  const feStyle = fe.p?.style as sg.ForendStyle;
  const [fx0, fx1] = sg.forendX(feStyle);
  const mx = sg.muzzleX(len);
  const woodFinish = WOOD_FINISHES.has(build.finishes.furniture ?? "black");
  // synthetic parts stay black polymer when the furniture zone is a wood finish
  const furn = (p: Product): MatKey =>
    isWood(p) || !woodFinish ? "furniture" : "polymer";
  const chokeOn = !!choke && sg.hasRib(bStyle);

  /* receiver & action */
  add(
    "receiver",
    "Receiver",
    RECV,
    "Slab-sided frame that ties everything together: shells go in through the loading port underneath and come out of the ejection port on the right.",
    memo("sg/receiver", sg.receiver),
    [0, 0, 0]
  );
  const safety = pick(build, "safety");
  const safetyKind = (safety?.p?.kind as "big" | "red" | undefined) ?? "std";
  add(
    "safety",
    "Tang safety",
    RECV,
    "Sliding button on top of the receiver, under the thumb for either hand. Back is safe, forward is fire.",
    memo(safetyKind === "std" ? "sg/safety" : `sg/safety/${safetyKind}`, () =>
      sg.safetyButton(safetyKind)
    ),
    [0, 45, 0],
    safety ? fromSlot("safety", safety) : {}
  );
  const handle = semi ? pick(build, "chargingHandle") : undefined;
  const handleKind = (handle?.p?.kind as sg.HandleKind | undefined) ?? "std";
  add(
    "bolt",
    "Bolt",
    RECV,
    semi
      ? "Carries the twin extractors and the locking block that wedges into the barrel extension; the handle on the right cocks it by hand."
      : "Carries the twin extractors and the locking block that wedges into the barrel extension when the forend is pushed home.",
    memo(
      handleKind === "std"
        ? `sg/bolt/${action}`
        : `sg/bolt/${action}/${handleKind}`,
      () => sg.bolt(action, handleKind)
    ),
    [-200, 35, 0],
    handle ? fromSlot("chargingHandle", handle) : {}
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
    bStyle === "cantilever"
      ? "Rifled slug barrel. The scope rail is part of the barrel, so the optic's zero stays put when the barrel comes off."
      : "Smooth-bored 12 gauge barrel. Its lug slips over the magazine tube and the magazine cap holds it on, so it comes off without tools.",
    memo(
      `sg/barrel/${len}/${bStyle}/${te}/${semi}${chokeOn ? "/ck" : ""}`,
      () => sg.barrel(len, bStyle, te, semi, chokeOn)
    ),
    [80, 75, 0],
    fromSlot("barrel", barrel)
  );
  if (chokeOn && choke) {
    const cs = choke.p?.style as sg.ChokeStyle;
    const cm = choke.p?.mat as MatKey;
    add(
      "choke",
      "Choke tube",
      BBL,
      choke.blurb,
      memo(`sg/choke/${cs}/${cm}`, () => sg.chokeTube(cs, cm)),
      [150, 75, 0],
      { ...fromSlot("choke", choke), at: [mx, 0, 0] }
    );
  }
  add(
    "tube",
    "Magazine tube",
    BBL,
    extMat
      ? `Factory tube with a screw-on extension, holding ${nRounds} shells nose to tail.`
      : `Tubular magazine under the barrel holding ${nRounds} shells nose to tail.`,
    memo(extMat ? `sg/tube/${te}/${extMat}` : `sg/tube/${te}`, () =>
      sg.magazineTube(te, extMat)
    ),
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
  const fol = pick(build, "follower");
  add(
    "follower",
    "Follower",
    BBL,
    "Smooth cup between the spring and the last shell, shaped so it cannot tip in the tube.",
    fol
      ? memo(`sg/follower/${fol.p?.mat}/${fol.p?.long}`, () =>
          sg.follower(fol.p?.mat as MatKey, !!fol.p?.long)
        )
      : memo("sg/follower", sg.follower),
    [-25, -62, 0],
    fol ? fromSlot("follower", fol) : {}
  );
  add(
    "mag-cap",
    "Magazine cap",
    BBL,
    "Knurled cap on the end of the tube. Unscrew it and the barrel slides off forward.",
    memo(`sg/cap/${te}`, () => sg.magazineCap(te)),
    [110, 0, 0]
  );
  if (nRounds >= 7 || tube.p?.ext) {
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
    {
      ...fromSlot("forend", fe),
      ...(feStyle === "dsf"
        ? {
            emitters: [
              { kind: "light" as const, color: "#fff1d0", at: sg.DSF_LAMP },
            ],
          }
        : {}),
    }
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
    memo(`sg/bars/${action}/${barsEnd}/${fx0}/${semi ? 0 : fx1}`, () =>
      sg.actionBars(action, barsEnd, semi ? undefined : [fx0 + 4, fx1 - 6])
    ),
    [20, semi ? -230 : -195, 0]
  );

  /* trigger group */
  const release = semi ? pick(build, "boltRelease") : undefined;
  add(
    "trigger-group",
    "Trigger group",
    FCG,
    semi
      ? "Trigger, hammer and guard in one housing held by a single pin, with the bolt release on the right."
      : "Trigger, hammer and guard in one housing held by a single pin; the action lock lever behind the guard frees the forend.",
    memo(release ? `sg/fcg/${action}/big` : `sg/fcg/${action}`, () =>
      sg.triggerGroup(action, !!release)
    ),
    [-10, -125, 0],
    release ? fromSlot("boltRelease", release) : {}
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
  const cruiser = stStyle === "cruiser";
  add(
    "stock",
    cruiser ? "Pistol grip" : "Stock",
    STOCK,
    cruiser
      ? "Pistol grip alone, with no shoulder stock: the gun is held out in front or at the hip."
      : "Shoulders the gun and sets where the eye sits over the sight line.",
    memo(`sg/stock/${stStyle}/${stMat}`, () => sg.stock(stStyle, stMat)),
    [-300, 0, 0],
    fromSlot("stock", stock)
  );
  add(
    "recoil-pad",
    cruiser ? "Grip cap" : "Recoil pad",
    STOCK,
    cruiser
      ? "Rubber cap on the end of the grip."
      : "Rubber pad that spreads a 12 gauge's kick over the shoulder.",
    memo(`sg/pad/${stStyle}`, () => sg.recoilPad(stStyle)),
    [cruiser ? -330 : -360, cruiser ? -20 : 0, 0]
  );
  add(
    "stock-bolt",
    "Stock bolt",
    STOCK,
    "Long bolt through the stock into the rear of the receiver.",
    cruiser
      ? memo("sg/stockbolt/grip", () => sg.stockBolt(-262))
      : memo("sg/stockbolt", () => sg.stockBolt()),
    [-160, 0, 0]
  );

  /* sights */
  const kind = sight.p?.kind as
    | "bead"
    | "ghost"
    | "rifle"
    | "bigdot"
    | "shotrail";
  const ribLift = sg.hasRib(bStyle) ? 6.5 : 0;
  const frontKind = kind === "shotrail" ? "bigdot" : kind;
  const frontX =
    frontKind === "bead" || frontKind === "bigdot" ? mx - 6 : mx - 26;
  add(
    "front-sight",
    kind === "bead" ? "Front bead" : "Front sight",
    ACC,
    sight.blurb,
    memo(`sg/front/${frontKind}`, () => sg.frontSight(frontKind)),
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
  } else if (kind === "shotrail") {
    add(
      "rear-sight",
      "ShotRail with ghost ring",
      ACC,
      "Receiver rail with a ghost ring aperture at its rear; optics clamp to the rail ahead of it.",
      memo("sg/shotrail", sg.shotRail),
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
  const mountKind = mount?.p?.kind as "short" | "full" | "plate" | undefined;
  if (mount) {
    add(
      "optic-mount",
      mount.name,
      ACC,
      mount.blurb,
      mountKind === "full"
        ? memo("sg/fullrail", sg.fullRail)
        : mountKind === "plate"
          ? memo("sg/plate", sg.microPlate)
          : memo("sg/rail", sg.opticRail),
      [0, 55, 0],
      fromSlot("opticMount", mount)
    );
  }
  if (optic) {
    const cant = bStyle === "cantilever";
    if (!mount && !cant && kind !== "shotrail") {
      add(
        "optic-rail",
        "Receiver optic rail",
        ACC,
        "Short Picatinny rail screwed to the receiver top through the factory holes.",
        memo("sg/rail", sg.opticRail),
        [0, 55, 0]
      );
    }
    const m = accessory(optic.p?.model as string);
    let x0: number = SG.RAIL_X0;
    let x1: number = SG.RAIL_X1;
    let y: number = SG.RAIL_TOP;
    if (cant) {
      x0 = sg.CANT.x0;
      x1 = sg.CANT.x1;
      y = sg.CANT.top;
    } else if (mountKind === "full") {
      x0 = sg.FULL_RAIL.x0;
      x1 = sg.FULL_RAIL.x1;
    } else if (mountKind === "plate") {
      x0 = sg.PLATE.x + m.span[0];
      x1 = sg.PLATE.x + m.span[1];
      y = sg.PLATE.top;
    }
    const mid = cant
      ? (x0 + x1) / 2 - 40
      : mountKind === "full"
        ? SG.RAIL_X0 + (SG.RAIL_X1 - SG.RAIL_X0) / 2
        : (x0 + x1) / 2;
    const seat =
      mountKind === "plate"
        ? sg.PLATE.x
        : snap(mid - (m.span[0] + m.span[1]) / 2);
    const lo = Math.ceil((x0 - m.span[0] - seat) / 10);
    const hi = Math.floor((x1 - m.span[1] - seat) / 10);
    const travel = { min: Math.min(lo, 0), max: Math.max(hi, 0) };
    const steps = Math.max(
      travel.min,
      Math.min(travel.max, build.offsets.optic ?? 0)
    );
    add(
      "optic",
      "Optic",
      ACC,
      optic.blurb,
      m.geo,
      cant ? [80, 150, 0] : [0, 120, 0],
      {
        ...fromSlot("optic", optic),
        at: [seat + steps * 10, y, 0],
        travel,
        emitters: m.emitters,
      }
    );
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
    const ck = carrier.p?.kind as sg.CarrierKind;
    const n = (carrier.p?.n as number | undefined) ?? 6;
    add(
      "shell-carrier",
      "Shell carrier",
      ACC,
      carrier.blurb,
      memo(n === 6 ? `sg/carrier/${ck}` : `sg/carrier/${ck}/${n}`, () =>
        sg.shellCarrier(ck, n)
      ),
      [0, 0, -70],
      fromSlot("shellCarrier", carrier)
    );
    add(
      "carrier-shells",
      "Spare shells",
      ACC,
      `${n === 6 ? "Six" : "Four"} spare 12 gauge shells, brass down, ready to top up the tube or load a slug.`,
      memo(n === 6 ? "sg/carriershells" : `sg/carriershells/${n}`, () =>
        sg.carrierShells(n)
      ),
      [0, 0, -160]
    );
  }

  const slingP = pick(build, "sling");
  const front: [number, number] = [te + 4, SG.TUBE_Y - 20];
  const rear = sg.slingRear(stStyle);
  if (slingP) {
    const sk = slingP.p?.kind as sg.SlingKind;
    add(
      "sling",
      "Sling",
      ACC,
      slingP.blurb,
      memo(`sg/sling/${sk}/${front.join(",")}/${rear.join(",")}`, () =>
        sg.sling(sk, front, rear)
      ),
      [0, -150, -150],
      fromSlot("sling", slingP)
    );
  }

  /* notes */
  if (len < 18) {
    notes.push({
      level: "warn",
      text: cruiser
        ? `A ${len}" barrel is legal on a pistol-grip-only gun only when it was made that way from new (sold as a 'firearm', over 26" overall). Shortening a shotgun that had a stock makes an NFA weapon.`
        : `A ${len}" barrel with a shoulder stock is a short-barreled shotgun under the National Firearms Act and needs an approved ATF registration before it is assembled.`,
    });
  } else if (len < 20) {
    notes.push({
      level: "info",
      text: `The ${len}" barrel is above the 18" federal minimum for a shotgun; a shorter barrel would make it an NFA short-barreled shotgun.`,
    });
  }
  if (bStyle === "vent" || bStyle === "turkey") {
    notes.push({
      level: "info",
      text: "US migratory bird hunting limits a shotgun to three shells in total, so a waterfowl gun needs a magazine plug.",
    });
  }
  if (stock.regulatory?.includes("stock.folding-or-telescoping")) {
    notes.push({
      level: "info",
      text: "Some states restrict telescoping or folding stocks on shotguns; check local law.",
    });
  }
  if (semi) {
    notes.push({
      level: "info",
      text: "Shown on a shared 500/590-pattern model. On real guns, semi-automatic barrels, forends and bolts are model-specific and do not swap with pump-action parts.",
    });
  }

  const slingMid: Vec3 = [
    (front[0] + rear[0]) / 2,
    (front[1] + rear[1]) / 2 -
      Math.min(150, Math.hypot(rear[0] - front[0], rear[1] - front[1]) * 0.17),
    0,
  ];
  const anchors: Record<string, Vec3> = {
    barrel: [(60 + mx) / 2, 17, 0],
    tube: [te - 20, SG.TUBE_Y, 17],
    forend: [(fx0 + fx1) / 2, SG.TUBE_Y, feStyle === "alu" ? 36 : 28],
    stock: cruiser ? [-275, -80, 20] : [-380, -40, 24],
    choke: [mx + 14, 0, 16],
    follower: [8, SG.TUBE_Y, 17],
    sights: [frontX, 26 + ribLift, 0],
    optic: [(SG.RAIL_X0 + SG.RAIL_X1) / 2, SG.RAIL_TOP + 8, 0],
    opticMount: [-100, SG.REC_TOP + 4, 12],
    light: [lightX, faceY, faceZ + 12],
    shellCarrier: [-110, -10, -SG.REC_HALF - 10],
    sling: slingMid,
    safety: [-207, SG.REC_TOP + 12, 0],
    chargingHandle: [SG.BREECH - 34, 2, 46],
    boltRelease: [-134, -50, 16],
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
        "stainless",
        "bronze",
        "tungsten",
      ],
      defaultId: "matteblue",
    },
    {
      id: "furniture",
      label: "Furniture",
      options: [
        "black",
        "fde",
        "odg",
        "wolf",
        "walnut",
        "darkwalnut",
        "tungsten",
      ],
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
