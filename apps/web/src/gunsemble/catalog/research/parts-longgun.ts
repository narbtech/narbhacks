import type { z } from "zod";
import type { PartProposal, ProductResearch } from "../../contracts";

type Proposal = z.input<typeof PartProposal>;
type Research = z.input<typeof ProductResearch>;
type Src = NonNullable<Research["sources"]>[number];
type Fit = NonNullable<Research["fitments"]>[number];
type Spec = NonNullable<Research["specs"]>[number];

const TODAY = "2026-11-22";
const AGENT = "parts";

const src = (
  url: string,
  publisher: string,
  kind: Src["kind"],
  title: string
): Src => ({ url, publisher, kind, title, retrievedAt: TODAY });

const RETAILER_IDS: Record<string, string> = {
  Brownells: "brownells",
  "Primary Arms": "primary-arms",
  OpticsPlanet: "opticsplanet",
  "Palmetto State Armory": "palmetto-state-armory",
  "Sportsman's Warehouse": "sportsmans-warehouse",
  Scheels: "scheels",
  "Euro Optic": "euro-optic",
};

interface Part {
  id: string;
  platform: Proposal["platform"];
  slot: string;
  brand: string;
  name: string;
  category: Proposal["category"];
  visual?: Proposal["visual"];
  madeFor?: string[];
  /** First source; a manufacturer page gets a manufacturer-page listing, an approved retailer a product-page listing. */
  source: Src;
  extraSources?: Src[];
  mfrRetailerId?: string;
  fitments?: Fit[];
  specs?: Spec[];
  msrpUsd?: number;
  sku?: string;
  regulatory?: Research["regulatory"];
  inferred?: string;
}

const PARTS: Part[] = [];
const add = (p: Part) => PARTS.push(p);

/* ------------------------------------------------------------------ */
/* Shotgun                                                             */
/* ------------------------------------------------------------------ */

add({
  id: "sx-magpul-sga-870-set",
  platform: "shotgun",
  slot: "stock",
  brand: "Magpul",
  name: "Magpul SGA stock and MOE M-LOK forend set for Remington 870",
  category: "stock",
  visual: {
    note: "Fixed synthetic buttstock with spacer-adjustable length of pull, paired with a long forend carrying M-LOK slots.",
  },
  madeFor: ["rem870"],
  source: src(
    "https://www.brownells.com/gun-parts/shotgun-parts/shotgun-stocks-parts/remington-870-sga-buttstock--m-lok-forend-sets",
    "Brownells",
    "retailer",
    "Remington 870 SGA buttstock and M-LOK forend sets"
  ),
  extraSources: [
    src(
      "https://www.opticsplanet.com/magpul-remington-870-sga-stock-forend-set.html",
      "OpticsPlanet",
      "retailer",
      "Magpul Remington 870 SGA stock and forend set"
    ),
  ],
  specs: [
    { label: "Length of pull", value: "Adjustable with included spacers" },
    {
      label: "Colours listed",
      value:
        "Black, FDE, Gray (Brownells); Orange also seen at other retailers",
    },
  ],
});

add({
  id: "sx-magpul-moe-forend-870",
  platform: "shotgun",
  slot: "forend",
  brand: "Magpul",
  name: "Magpul MOE M-LOK forend for Remington 870",
  category: "handguard",
  visual: {
    note: "Extended polymer forend with M-LOK slots and front and rear hand stops.",
  },
  madeFor: ["rem870"],
  source: src(
    "https://magpul.com/moe-m-lok-forend-remington-870.html",
    "Magpul",
    "manufacturer",
    "MOE M-LOK Forend - Remington 870"
  ),
  mfrRetailerId: "magpul",
  fitments: [
    {
      target: "Remington 870 Super Mag",
      state: "incompatible",
      statement:
        "The forend is not compatible with the Remington 870 Super Mag.",
      source: src(
        "https://magpul.com/moe-m-lok-forend-remington-870.html",
        "Magpul",
        "manufacturer",
        "MOE M-LOK Forend - Remington 870"
      ),
    },
  ],
});

add({
  id: "sx-mesa-urbino-870",
  platform: "shotgun",
  slot: "stock",
  brand: "Mesa Tactical",
  name: "Mesa Tactical Urbino tactical stock for Remington 870",
  category: "stock",
  visual: {
    lengthIn: 12.75,
    note: "Shortened pistol-grip tactical stock; the length figure is length of pull.",
  },
  madeFor: ["rem870"],
  source: src(
    "https://www.shootingillustrated.com/content/mesa-tactical-urbino-tactical-stock-system-for-the-remington-870",
    "Shooting Illustrated",
    "other",
    "Mesa Tactical Urbino Tactical Stock System for the Remington 870"
  ),
  extraSources: [
    src(
      "https://www.brownells.com/gun-parts/shotgun-parts/shotgun-forends/urbino-tactical-shotgun-buttstocks",
      "Brownells",
      "retailer",
      "Urbino tactical shotgun buttstocks"
    ),
  ],
  specs: [
    { label: "Length of pull", value: "12.75 in (Brownells description)" },
    {
      label: "Material",
      value: "Injection-molded, glass-filled nylon (Brownells description)",
    },
  ],
});

add({
  id: "sx-mesa-leo-gen2-moss",
  platform: "shotgun",
  slot: "stock",
  brand: "Mesa Tactical",
  name: "Mesa Tactical LEO Gen II telescoping stock adapter for Mossberg 500/590A1",
  category: "stock",
  visual: {
    note: "Machined aluminium adapter that carries an AR-15 style telescoping buttstock and pistol grip on the shotgun.",
  },
  madeFor: ["moss500"],
  source: src(
    "https://www.brownells.com/gun-parts/shotgun-parts/shotgun-stocks-parts/leo-gen-ii-telescoping-stock-adapter-mossberg-500590a1mav-88/",
    "Brownells",
    "retailer",
    "LEO Gen II telescoping stock adapter, Mossberg 500/590A1/Maverick 88"
  ),
  extraSources: [
    src(
      "https://gunmagwarehouse.com/mesa-tactical-leo-gen-ii-stock-adapter-for-mossberg-500-590a1-maverick-88.html",
      "Gun Mag Warehouse",
      "retailer",
      "Mesa Tactical LEO Gen II Stock Adapter for Mossberg 500 / 590A1 / Maverick 88"
    ),
  ],
  regulatory: ["stock.folding-or-telescoping"],
  specs: [
    {
      label: "Construction",
      value:
        "CNC-machined aircraft aluminium; hydraulic recoil buffer replaces the usual receiver extension tube",
    },
  ],
});

add({
  id: "sx-mesa-leo-gen2-870",
  platform: "shotgun",
  slot: "stock",
  brand: "Mesa Tactical",
  name: "Mesa Tactical LEO Gen II stock kit for Remington 870",
  category: "stock",
  visual: {
    color: "black",
    note: "Telescoping AR-style stock carried on a machined adapter, with pistol grip.",
  },
  madeFor: ["rem870"],
  source: src(
    "https://www.thefirearmblog.com/blog/2023/04/14/tfb-review-mesa-tactical-gen-ii-leo-stock-kit-remington-870-shotguns/",
    "The Firearm Blog",
    "other",
    "TFB Review: Mesa Tactical Gen II LEO Stock Kit for Remington 870 Shotguns"
  ),
  extraSources: [
    src(
      "https://palmettostatearmory.com/mesa-tactical-leo-stock-black-remington-870-12ga-91160.html",
      "Palmetto State Armory",
      "retailer",
      "Mesa Tactical LEO stock, black, Remington 870 12 ga"
    ),
  ],
  regulatory: ["stock.folding-or-telescoping"],
});

add({
  id: "sx-hogue-overmolded-moss500",
  platform: "shotgun",
  slot: "stock",
  brand: "Hogue",
  name: "Hogue OverMolded shotgun stock, 12 in length of pull, Mossberg 500",
  category: "stock",
  visual: { color: "black", note: "Fixed stock with a soft rubber overmold." },
  madeFor: ["moss500"],
  source: src(
    "https://www.hogueinc.com/mossberg-500-overmolded-shotgun-stock-12-l-o-p",
    "Hogue",
    "manufacturer",
    'OverMolded Shotgun Stock (12" L.O.P.) - Black'
  ),
  mfrRetailerId: "hogue",
  msrpUsd: 69.95,
  specs: [{ label: "Length of pull", value: "12 in" }],
});

add({
  id: "sx-pwarms-m4-collapsible",
  platform: "shotgun",
  slot: "stock",
  brand: "PW Arms",
  name: "PW Arms M4 Tactical adjustable collapsible stock kit",
  category: "stock",
  visual: {
    note: "Three-position collapsible stock for Benelli M4 style shotguns.",
  },
  madeFor: ["benelli.m4"],
  source: src(
    "https://www.primaryarms.com/pw-arms-m4-tactical-adjustable-collapsible-stock-kit",
    "Primary Arms",
    "retailer",
    "PW Arms M4 Tactical Adjustable Collapsible Stock Kit"
  ),
  regulatory: ["stock.folding-or-telescoping"],
  inferred:
    "Search summary described three positions; exact fitment to each Benelli M4 variant was not confirmed.",
});

add({
  id: "sx-vang-comp-ext-870",
  platform: "shotgun",
  slot: "tube",
  brand: "Vang Comp Systems",
  name: "Vang Comp Systems +1 magazine extension for Remington 12 gauge",
  category: "magazine.accessory",
  visual: {
    color: "matte black",
    note: "Tube extension that lengthens the magazine tube; kit includes follower and extended spring.",
  },
  madeFor: ["rem870"],
  source: src(
    "https://palmettostatearmory.com/vang-comp-systems-1-magazine-extension-remington-12ga-matte-black.html",
    "Palmetto State Armory",
    "retailer",
    "Vang Comp Systems +1 magazine extension, Remington 12 ga, matte black"
  ),
  extraSources: [
    src(
      "https://www.brownells.com/brands/vang-comp-systems/gun-parts/shotgun-parts/shotgun-magazine-tubes-and-parts/magazine-tube-extensions",
      "Brownells",
      "retailer",
      "Vang Comp Systems magazine tube extensions"
    ),
    src(
      "https://rem870.com/2015/05/21/remington-870-vang-comp-systems-magazine-extension-tube-review",
      "Rem870.com",
      "other",
      "Remington 870 Vang Comp Systems magazine extension tube review"
    ),
  ],
  fitments: [
    {
      target: "rem870",
      state: "confirmed",
      statement:
        "Search summary of the Brownells listing states the +1 kit fits Remington 870/1100/11-87.",
      source: src(
        "https://www.brownells.com/brands/vang-comp-systems/gun-parts/shotgun-parts/shotgun-magazine-tubes-and-parts/magazine-tube-extensions",
        "Brownells",
        "retailer",
        "Vang Comp Systems magazine tube extensions"
      ),
    },
  ],
});

add({
  id: "sx-vang-comp-ext-590",
  platform: "shotgun",
  slot: "tube",
  brand: "Vang Comp Systems",
  name: "Vang Comp Systems 2-round magazine extension for Mossberg 590",
  category: "magazine.accessory",
  visual: { note: "Two-shell magazine tube extension." },
  madeFor: ["moss500"],
  source: src(
    "https://www.brownells.com/gun-parts/shotgun-parts/shotgun-magazine-tubes-and-parts/mossberg-590-shotgun-magazine-tube-extension",
    "Brownells",
    "retailer",
    "Mossberg 590 shotgun magazine tube extension"
  ),
  fitments: [
    {
      target: "Mossberg 590 Shockwave",
      state: "incompatible",
      statement:
        "The listing warns the extension will not work with Mossberg 590 Shockwave firearms; the 590A1 is the intended fit.",
      source: src(
        "https://www.brownells.com/gun-parts/shotgun-parts/shotgun-magazine-tubes-and-parts/mossberg-590-shotgun-magazine-tube-extension",
        "Brownells",
        "retailer",
        "Mossberg 590 shotgun magazine tube extension"
      ),
    },
  ],
});

add({
  id: "sx-nordic-ext-plus1",
  platform: "shotgun",
  slot: "tube",
  brand: "Nordic Components",
  name: "Nordic Components 12 gauge magazine tube extension kit, +1 round",
  category: "magazine.accessory",
  visual: {
    color: "matte black",
    note: "Tube extension kit adding one round of capacity.",
  },
  source: src(
    "https://www.cheaperthandirt.com/nordic-components-12-gauge-shotgun-magazine-tube-extension-kit-plus-1-round-capacity-matte-black/FC-816696021454.html",
    "Cheaper Than Dirt",
    "retailer",
    "Nordic Components 12 gauge shotgun magazine tube extension kit, +1 round, matte black"
  ),
  extraSources: [
    src(
      "https://www.brownells.com/brands/vang-comp-systems/gun-parts/shotgun-parts/shotgun-magazine-tubes-and-parts/magazine-tube-extensions",
      "Brownells",
      "retailer",
      "Magazine tube extensions"
    ),
  ],
  inferred:
    "Host shotgun models were not stated in the result seen; a Brownells note says an extension nut is sold separately.",
});

add({
  id: "sx-carlsons-m4-ext-7",
  platform: "shotgun",
  slot: "tube",
  brand: "Carlson's",
  name: "Carlson's magazine extension for Benelli M4, 7 shot, blued steel",
  category: "magazine.accessory",
  visual: {
    capacity: 7,
    color: "blued",
    note: "Steel tube extension that brings the M4 to seven shells.",
  },
  madeFor: ["benelli.m4"],
  source: src(
    "https://www.sportsmans.com/shooting-gear-gun-supplies/gun-parts-accessories/gun-parts-magazines/magazines-clips/speed-loaders-mag-accessories/carlsons-benelli-m4-12-gauge-shotgun-magazine-extension-7-shot/p/1929864",
    "Sportsman's Warehouse",
    "retailer",
    "Carlson's Benelli M4 12 gauge magazine extension, 7 shot"
  ),
  extraSources: [
    src(
      "https://palmettostatearmory.com/carlson-s-choke-tubes-benelli-m4-steel-magazine-extension-blue-04508.html",
      "Palmetto State Armory",
      "retailer",
      "Carlson's Benelli M4 steel magazine extension, blue"
    ),
  ],
});

add({
  id: "sx-black-river-m4-ext",
  platform: "shotgun",
  slot: "tube",
  brand: "Black River Manufacturing",
  name: "Black River Manufacturing Benelli M4 extended magazine tube",
  category: "magazine.accessory",
  visual: {
    note: "Extended magazine tube for the Benelli M4; sold in several colours.",
  },
  madeFor: ["benelli.m4"],
  source: src(
    "https://www.opticsplanet.com/black-river-manufacturing-benelli-m4-extended-magazine-tube.html",
    "OpticsPlanet",
    "retailer",
    "Black River Manufacturing Benelli M4 extended magazine tube"
  ),
});

add({
  id: "sx-xs-bigdot-ventrib",
  platform: "shotgun",
  slot: "sights",
  brand: "XS Sights",
  name: "XS Sights Big Dot shotgun bead, vent rib barrel",
  category: "sight.iron",
  visual: {
    note: "Oversized dot front bead that replaces the bead on a ventilated-rib barrel.",
  },
  source: src(
    "https://xssights.com/products/big-dot-shotgun-bead-vent-rib.html",
    "XS Sights",
    "manufacturer",
    "Big Dot shotgun bead, vent rib"
  ),
  mfrRetailerId: "xs-sights",
  specs: [
    {
      label: "Note",
      value:
        "Stand-alone front sight; XS says it does not work with a rail or ghost ring system",
    },
  ],
});

add({
  id: "sx-xs-bigdot-plain",
  platform: "shotgun",
  slot: "sights",
  brand: "XS Sights",
  name: "XS Sights Big Dot tritium shotgun sight, bead on plain barrel",
  category: "sight.iron",
  visual: {
    note: "Oversized tritium dot front bead for a plain (non-ribbed) barrel.",
  },
  source: src(
    "https://palmettostatearmory.com/xs-sights-big-dot-tritium-shotgun-sight-sg-2003-3.html",
    "Palmetto State Armory",
    "retailer",
    "XS Sights Big Dot tritium shotgun sight SG-2003-3"
  ),
  extraSources: [
    src(
      "https://www.opticsplanet.com/xs-sight-systems-big-dot-tritium-for-shotgun-bead-on-plain-barrel-sg-2003-3.html",
      "OpticsPlanet",
      "retailer",
      "XS Big Dot tritium for shotgun, bead on plain barrel, SG-2003-3"
    ),
  ],
  sku: "SG-2003-3",
});

add({
  id: "sx-xs-shotrail-moss",
  platform: "shotgun",
  slot: "sights",
  brand: "XS Sights",
  name: "XS Sights ShotRail ghost ring with Big Dot for Mossberg",
  category: "sight.iron",
  visual: {
    note: "Receiver-mounted rail with an adjustable ghost ring rear and a Big Dot front bead.",
  },
  madeFor: ["moss500"],
  source: src(
    "https://xssights.com/products/rail-ghost-ring-big-dot-shotgun-mossberg.html",
    "XS Sights",
    "manufacturer",
    "Rail ghost ring, Big Dot shotgun, Mossberg"
  ),
  extraSources: [
    src(
      "https://www.opticsplanet.com/xs-sight-systems-shotrail-ghost-ring-big-dot-tritium-for-mossberg.html",
      "OpticsPlanet",
      "retailer",
      "XS ShotRail ghost ring Big Dot tritium for Mossberg"
    ),
  ],
  mfrRetailerId: "xs-sights",
  specs: [{ label: "Rail", value: "Accepts Weaver or Picatinny rings" }],
});

add({
  id: "sx-moss-500-bbl-20-vr",
  platform: "shotgun",
  slot: "barrel",
  brand: "Mossberg",
  name: "Mossberg 500 12 gauge all-purpose barrel, 20 in vent rib, Accu-Choke",
  category: "barrel",
  visual: {
    lengthIn: 20,
    color: "blued",
    note: "Vent rib with dual beads; ships with an Accu-Choke set.",
  },
  madeFor: ["moss500"],
  source: src(
    "https://www.mossberg.com/store/500-12-gauge-all-purpose-barrel-20-blued-6-shot-90140.html",
    "Mossberg",
    "manufacturer",
    '500 12 Gauge All-Purpose Barrel, 20" O.F. Mossberg & Sons'
  ),
  mfrRetailerId: "mossberg",
  sku: "90140",
  fitments: [
    {
      target: "moss500",
      state: "confirmed",
      statement:
        "Listed as compatible with 12 gauge Mossberg 500 and Maverick 88 six-shot models.",
      source: src(
        "https://www.mossberg.com/store/500-12-gauge-all-purpose-barrel-20-blued-6-shot-90140.html",
        "Mossberg",
        "manufacturer",
        '500 12 Gauge All-Purpose Barrel, 20"'
      ),
    },
  ],
});

add({
  id: "sx-moss-500-bbl-24-slug",
  platform: "shotgun",
  slot: "barrel",
  brand: "Mossberg",
  name: "Mossberg 500 12 gauge slug barrel, rifle sights, 24 in",
  category: "barrel",
  visual: {
    lengthIn: 24,
    color: "blued",
    note: "Cylinder-bore slug barrel with adjustable rifle sights.",
  },
  madeFor: ["moss500"],
  source: src(
    "https://www.mossberg.com/500-12-gauge-slug-barrel-rifle-sights-24-blued-90055.html",
    "Mossberg",
    "manufacturer",
    '500 12 Gauge Slug Barrel, Rifle Sights - 24" O.F. Mossberg & Sons'
  ),
  mfrRetailerId: "mossberg",
  sku: "90055",
  msrpUsd: 200,
  fitments: [
    {
      target: "Mossberg 500 Cruiser (54125) and Chainsaw (50460)",
      state: "incompatible",
      statement:
        "The page warns this barrel is not directly compatible with the 500 Cruiser #54125 or 500 Chainsaw #50460.",
      source: src(
        "https://www.mossberg.com/500-12-gauge-slug-barrel-rifle-sights-24-blued-90055.html",
        "Mossberg",
        "manufacturer",
        '500 12 Gauge Slug Barrel, Rifle Sights - 24"'
      ),
    },
  ],
});

add({
  id: "sx-moss-500-bbl-24-slugster",
  platform: "shotgun",
  slot: "barrel",
  brand: "Mossberg",
  name: "Mossberg 500 12 gauge Slugster barrel, cantilever mount, 24 in",
  category: "barrel",
  visual: {
    lengthIn: 24,
    color: "blued",
    note: "Fully rifled bore with an integral cantilever scope mount and rifle sights.",
  },
  madeFor: ["moss500"],
  source: src(
    "https://www.mossberg.com/500-12-gauge-slugster-barrel-with-cantilever-mount-with-rifle-sights-24-blued-6-shot-92056.html",
    "Mossberg",
    "manufacturer",
    '500 12 Gauge Slugster Barrel, Cantilever Mount - 24" - Blued (6-shot)'
  ),
  mfrRetailerId: "mossberg",
  sku: "92056",
  msrpUsd: 259,
});

add({
  id: "sx-moss-accu-choke-full",
  platform: "shotgun",
  slot: "choke",
  brand: "Mossberg",
  name: "Mossberg 12 gauge Accu-Choke tube, Full",
  category: "muzzle.device",
  visual: {
    note: "Short threaded choke tube that sits flush or near flush in the muzzle.",
  },
  madeFor: ["moss500"],
  source: src(
    "https://www.mossberg.com/12-gauge-accu-choke-tube-full-95190.html",
    "Mossberg",
    "manufacturer",
    "12 Gauge Accu-Choke Tube"
  ),
  mfrRetailerId: "mossberg",
  sku: "95190",
  fitments: [
    {
      target: "moss500",
      state: "confirmed",
      statement: "Listed for Mossberg 500, 535, 930 and Maverick 88 models.",
      source: src(
        "https://www.mossberg.com/12-gauge-accu-choke-tube-full-95190.html",
        "Mossberg",
        "manufacturer",
        "12 Gauge Accu-Choke Tube"
      ),
    },
  ],
});

add({
  id: "sx-carlsons-moss500-coyote",
  platform: "shotgun",
  slot: "choke",
  brand: "Carlson's",
  name: "Carlson's Mossberg 500 12 gauge Coyote choke tube",
  category: "muzzle.device",
  visual: {
    note: "Extended-style choke tube for the Mossberg 500 thread pattern.",
  },
  madeFor: ["moss500"],
  source: src(
    "https://www.sportsmans.com/shooting-gear-gun-supplies/gun-parts-accessories/gun-parts-magazines/shotgun-choke-tubes/carlsons-choke-tubes-coyote-12-gauge-mossberg-500-coyote-choke-tube/p/1886675",
    "Sportsman's Warehouse",
    "retailer",
    "Carlson's Coyote 12 gauge Mossberg 500 choke tube"
  ),
});

add({
  id: "sx-carlsons-moss500-buckshot",
  platform: "shotgun",
  slot: "choke",
  brand: "Carlson's",
  name: "Carlson's 12 gauge buckshot choke tube, Mossberg 500 / Browning Invector",
  category: "muzzle.device",
  visual: {
    note: "Choke tube for buckshot loads in the Mossberg 500 and Invector thread pattern.",
  },
  madeFor: ["moss500"],
  source: src(
    "https://www.sportsmans.com/shooting-gear-gun-supplies/gun-parts-accessories/gun-parts-magazines/shotgun-choke-tubes/carlsons-choke-tubes-buckshot-12-gauge-browning-invector-mossberg-500-waterfowl-choke-tube/p/1886680",
    "Sportsman's Warehouse",
    "retailer",
    "Carlson's buckshot 12 gauge Browning Invector / Mossberg 500 choke tube"
  ),
});

/* ------------------------------------------------------------------ */
/* Bolt action (Remington 700 pattern)                                 */
/* ------------------------------------------------------------------ */

add({
  id: "bx-mdt-acc-elite-sa",
  platform: "bolt",
  slot: "stock",
  brand: "MDT",
  name: "MDT ACC Elite chassis system, Remington 700 short action",
  category: "stock",
  visual: {
    lengthIn: 37.4,
    note: "Aluminium chassis with toolless adjustable buttstock and AICS-pattern magazine well.",
  },
  madeFor: ["rem700.sa"],
  source: src(
    "https://www.scheels.com/p/mdt-acc-elite-remington-700-sa-chassis-system/682157-106557/",
    "Scheels",
    "retailer",
    "MDT ACC Elite Remington 700 SA Chassis System"
  ),
  extraSources: [
    src(
      "https://mdttac.ca/products/acc-elite-chassis-system",
      "MDT",
      "manufacturer",
      "ACC Elite chassis system"
    ),
  ],
  sku: "106557",
  specs: [
    { label: "Overall length", value: "37.40 in (one retailer listing)" },
  ],
});

add({
  id: "bx-mdt-xrs-sa",
  platform: "bolt",
  slot: "stock",
  brand: "MDT",
  name: "MDT XRS chassis system, Remington 700 short action",
  category: "stock",
  visual: {
    color: "FDE",
    note: "CNC aluminium core with polymer panels; spacer-adjustable length of pull and AICS-pattern magazine well.",
  },
  madeFor: ["rem700.sa"],
  source: src(
    "https://www.primaryarms.com/mdt-xrs-chassis-remington-700-short-action-rh-fde",
    "Primary Arms",
    "retailer",
    "MDT XRS Chassis, Remington 700 Short Action, RH, FDE"
  ),
  extraSources: [
    src(
      "https://www.brownells.com/gun-parts/rifle-parts/rifle-stocks-parts/xrs-chassis-system",
      "Brownells",
      "retailer",
      "XRS chassis system"
    ),
  ],
});

add({
  id: "bx-mdt-lss-gen3-tactical-sa",
  platform: "bolt",
  slot: "stock",
  brand: "MDT",
  name: "MDT LSS Gen 3 Tactical chassis, Remington 700 short action",
  category: "stock",
  visual: {
    note: "Chassis with M-LOK forend, fully adjustable stock and aluminium V-block bedding; takes AICS-pattern magazines.",
  },
  madeFor: ["rem700.sa"],
  source: src(
    "https://gunmagwarehouse.com/mdt-lss-gen-3-tactical-remington-700-short-action-chassis.html",
    "Gun Mag Warehouse",
    "retailer",
    "MDT LSS Gen 3 Tactical Remington 700 Short Action Chassis"
  ),
});

add({
  id: "bx-mdt-lss-gen3-competitor-sa",
  platform: "bolt",
  slot: "stock",
  brand: "MDT",
  name: "MDT LSS Gen 3 Competitor chassis, Remington 700 short action",
  category: "stock",
  visual: {
    lengthIn: 10,
    note: "Competition chassis with a 10 in integrated ARCA rail along the forend.",
  },
  madeFor: ["rem700.sa"],
  source: src(
    "https://gunmagwarehouse.com/mdt-lss-gen-3-competitor-remington-700-short-action-chassis.html",
    "Gun Mag Warehouse",
    "retailer",
    "MDT LSS Gen 3 Competitor Remington 700 Short Action Chassis"
  ),
});

add({
  id: "bx-magpul-pro700-sa",
  platform: "bolt",
  slot: "stock",
  brand: "Magpul",
  name: "Magpul Pro 700 chassis stock, Remington 700 short action",
  category: "stock",
  visual: {
    note: "Billet aluminium skeleton clad in polymer, with an integrated AICS-pattern magazine well.",
  },
  madeFor: ["rem700.sa"],
  source: src(
    "https://cabelas.com/p/magpul-pro-700-chassis-stock-for-remington-700-short-action",
    "Cabela's",
    "retailer",
    "Magpul Pro 700 chassis stock for Remington 700 short action"
  ),
  specs: [
    {
      label: "Magazines",
      value: "Accepts PMAG 5 and PMAG 10 7.62 AC magazines",
    },
  ],
});

add({
  id: "bx-grayboe-renegade-sa",
  platform: "bolt",
  slot: "stock",
  brand: "Grayboe",
  name: "Grayboe Renegade stock, Remington 700 short action, M5 magwell",
  category: "stock",
  visual: {
    color: "black with gray web",
    note: "Synthetic stock with M5 detachable-magazine inlet.",
  },
  madeFor: ["rem700.sa"],
  source: src(
    "https://www.midwestgunworks.com/page/mgwi/prod/ren105-10",
    "Midwest Gun Works",
    "retailer",
    "Grayboe Renegade Stock, Rem 700 Short Action, Right Handed, M5, Black w/ Gray Web"
  ),
});

add({
  id: "bx-grayboe-eagle-pro-sa",
  platform: "bolt",
  slot: "stock",
  brand: "Grayboe",
  name: "Grayboe Eagle Pro stock, Remington 700 short action, M5 magwell",
  category: "stock",
  visual: {
    color: "black with gray web",
    note: "Synthetic stock with M5 inlet; described as a universal inlet for Remington 700 clone actions.",
  },
  madeFor: ["rem700.sa"],
  source: src(
    "https://www.midwestgunworks.com/page/mgwi/prod/eapro105-10",
    "Midwest Gun Works",
    "retailer",
    "Grayboe Eagle Pro Stock, Rem 700 Short Action, Right Handed, M5, Black w/ Gray Web"
  ),
});

add({
  id: "bx-grayboe-outlander-sa",
  platform: "bolt",
  slot: "stock",
  brand: "Grayboe",
  name: "Grayboe Outlander stock, Remington 700 short action, BDL",
  category: "stock",
  visual: {
    color: "black with gray web",
    note: "Synthetic hunting stock for the BDL (internal box magazine) pattern.",
  },
  madeFor: ["rem700.sa"],
  source: src(
    "https://www.midwestgunworks.com/page/mgwi/prod/out100-10",
    "Midwest Gun Works",
    "retailer",
    "Grayboe Outlander Stock, Rem 700 Short Action, Right Handed, BDL, Black w/ Gray Web"
  ),
});

add({
  id: "bx-manners-mcs-t-sa",
  platform: "bolt",
  slot: "stock",
  brand: "Manners",
  name: "Manners MCS-T non-adjustable cheek stock, Remington 700 short action, DBM",
  category: "stock",
  visual: {
    color: "black",
    note: "Composite hunting and tactical stock with a detachable-magazine mini chassis.",
  },
  madeFor: ["rem700.sa"],
  source: src(
    "https://www.grizzly.com/products/manners-t-non-adjustable-cheek-remington-700-short-action-dbm-m24-hunting-tactical-stock-black/bl1044",
    "Grizzly Industrial",
    "retailer",
    "Manners non-adjustable cheek Remington 700 short action DBM M24 stock, black"
  ),
  sku: "MCST700SADBMM24BLK",
});

add({
  id: "bx-impact-737r-26-65prc",
  platform: "bolt",
  slot: "barrel",
  brand: "Proof Research",
  name: "Proof Research Impact Precision 737R short action 26 in 6.5 PRC stainless pre-fit barrel",
  category: "barrel",
  visual: {
    lengthIn: 26,
    color: "stainless",
    note: "Heavy match-style pre-fit barrel.",
  },
  source: src(
    "https://gunmagwarehouse.com/proof-research-impact-precision-737r-short-action-26-6-5-prc-1-7-5-stainless-steel-barrel.html",
    "Gun Mag Warehouse",
    "retailer",
    "PROOF Research Impact Precision 737R Short Action 26 6.5 PRC 1:7.5 Stainless Steel Pre-Fit Barrel"
  ),
  specs: [{ label: "Chambering and twist", value: "6.5 PRC, 1:7.5" }],
  inferred:
    "Whether the 737R pattern drops onto a Remington 700 footprint was not stated in the listing seen.",
});

add({
  id: "bx-eabco-accuracy-65cm",
  platform: "bolt",
  slot: "barrel",
  brand: "E. Arthur Brown",
  name: "EABCO Accuracy barrel for Remington 700, 6.5 Creedmoor 1:8, blued",
  category: "barrel",
  visual: { color: "blued", note: "Replacement barrel for the Remington 700." },
  madeFor: ["rem700.sa"],
  source: src(
    "https://eabco.com/eabco-accuracy-barrel-fits-remington-700-6-5-creedmoor-1-8-blue/",
    "E. Arthur Brown Company",
    "retailer",
    "EABCO Accuracy barrel fits Remington 700, 6.5 Creedmoor 1-8, blue"
  ),
  specs: [{ label: "Chambering and twist", value: "6.5 Creedmoor, 1:8" }],
  inferred:
    "The page title says Remington 700; short versus long action was not shown in the result.",
});

add({
  id: "bx-timney-hit-700",
  platform: "bolt",
  slot: "trigger",
  brand: "Timney",
  name: "Timney HIT trigger for Remington 700",
  category: "trigger",
  visual: {
    color: "black",
    note: "Replacement trigger unit with a bladed shoe.",
  },
  madeFor: ["rem700.sa"],
  source: src(
    "https://www.sportsmans.com/shooting-gear-gun-supplies/gun-parts-accessories/gun-parts-magazines/rifle-parts/rifle-triggers/timney-hit-remington-700-rifle-trigger-black/p/1664027",
    "Sportsman's Warehouse",
    "retailer",
    "Timney HIT Remington 700 Rifle Trigger - Black"
  ),
  extraSources: [
    src(
      "https://www.eurooptic.com/timney-remington-700-right-hand-black-8-oz-hit-trigger",
      "Euro Optic",
      "retailer",
      "Timney Remington 700 right hand black 8 oz HIT trigger"
    ),
  ],
  specs: [{ label: "Pull weight", value: "From 8 oz up to 2 lb (listing)" }],
});

add({
  id: "bx-geissele-super-700",
  platform: "bolt",
  slot: "trigger",
  brand: "Geissele",
  name: "Geissele Automatics Super 700 two-stage trigger",
  category: "trigger",
  visual: {
    note: "Two-stage replacement trigger for Remington 700 pattern actions.",
  },
  madeFor: ["rem700.sa"],
  source: src(
    "https://gunmagwarehouse.com/geissele-automatics-super-700-trigger.html",
    "Gun Mag Warehouse",
    "retailer",
    "Geissele Automatics Super 700 Trigger"
  ),
  extraSources: [
    src(
      "https://www.eurooptic.com/geissele-super-700-2-stage-trigger-for-remington-700-and-r700-actions-05-706",
      "Euro Optic",
      "retailer",
      "Geissele Super 700 2-stage trigger for Remington 700 and R700 actions"
    ),
  ],
  sku: "05-706",
  specs: [
    {
      label: "Pull weight",
      value:
        "1.5 to 3.5 lb adjustable, 2.5 lb factory setting (retailer listings)",
    },
  ],
});

add({
  id: "bx-jewell-hvr",
  platform: "bolt",
  slot: "trigger",
  brand: "Jewell",
  name: "Jewell HVR single-stage trigger for Remington 700",
  category: "trigger",
  visual: {
    note: "Single-stage replacement trigger, adjustable from outside the stock.",
  },
  madeFor: ["rem700.sa"],
  source: src(
    "https://rem870.com/2016/01/12/5-best-remington-700-triggers",
    "Rem870.com",
    "other",
    "Best Remington 700 triggers: Jewell HVR, Timney Calvin Elite, Shilen"
  ),
});

add({
  id: "bx-hawkins-m5-sa",
  platform: "bolt",
  slot: "bottomMetal",
  brand: "Hawkins Precision",
  name: "Hawkins Precision M5 Oberndorf bottom metal, Remington short action",
  category: "magazine.accessory",
  visual: { note: "Detachable-box-magazine bottom metal in the M5 pattern." },
  madeFor: ["rem700.sa"],
  source: src(
    "https://gunmagwarehouse.com/hawkins-precision-m5-oberndorf-bottom-metal-for-remington-short-actions-standard-box.html",
    "Gun Mag Warehouse",
    "retailer",
    "Hawkins Precision M5 Oberndorf Bottom Metal for Remington Short Actions - Standard Box"
  ),
  extraSources: [
    src(
      "https://www.brownells.com/gun-parts/rifle-parts/rifle-receivers-parts/remington-700-m5-dbm-bottom-metals",
      "Brownells",
      "retailer",
      "Remington 700 M5 DBM bottom metals"
    ),
  ],
});

add({
  id: "bx-mdt-badger-m5-sa",
  platform: "bolt",
  slot: "bottomMetal",
  brand: "MDT",
  name: "MDT Badger M5 hunting bottom metal, Remington 700 short action",
  category: "magazine.accessory",
  visual: { note: "M5-pattern detachable box magazine bottom metal." },
  madeFor: ["rem700.sa"],
  source: src(
    "https://gunmagwarehouse.com/mdt-badger-m5-remington-700-sa-hunting-bottom-metal.html",
    "Gun Mag Warehouse",
    "retailer",
    "MDT Badger M5 Remington 700 SA Hunting Bottom Metal"
  ),
});

add({
  id: "bx-seekins-20moa-base-sa",
  platform: "bolt",
  slot: "scopeBase",
  brand: "Seekins Precision",
  name: "Seekins Precision 20 MOA scope base, Remington 700 short action, #8-40 screws",
  category: "optic.mount",
  visual: {
    color: "black",
    note: "One-piece Picatinny-style base with 20 MOA of built-in elevation.",
  },
  madeFor: ["rem700.sa"],
  source: src(
    "https://gunmagwarehouse.com/seekins-precision-remington-700-sa-20moa-8-40-screws-scope-base.html",
    "Gun Mag Warehouse",
    "retailer",
    "Seekins Precision Remington 700 SA 20MOA #8-40 Screws Scope Base"
  ),
  extraSources: [
    src(
      "https://seekinsprecision.com/moa-scope-bases.html",
      "Seekins Precision",
      "manufacturer",
      "MOA scope bases"
    ),
  ],
  specs: [{ label: "Elevation", value: "20 MOA" }],
});

add({
  id: "bx-tbac-ultra-9",
  platform: "bolt",
  slot: "muzzle",
  brand: "Thunder Beast Arms",
  name: "Thunder Beast Arms Ultra 9 suppressor (Gen2)",
  category: "muzzle.suppressor",
  visual: {
    note: "Full-size precision rifle suppressor; sold in .30 caliber and 6.5 mm versions.",
  },
  source: src(
    "https://thunderbeastarms.com/products/ultra-9",
    "Thunder Beast Arms",
    "manufacturer",
    "Ultra 9 Suppressor [Gen2]"
  ),
  mfrRetailerId: "thunder-beast-arms",
  regulatory: ["nfa.suppressor"],
});

add({
  id: "bx-atlas-bt46-nc",
  platform: "bolt",
  slot: "bipod",
  brand: "B&T Industries (Atlas)",
  name: "Atlas BT46-NC PSR bipod, no clamp",
  category: "bipod",
  visual: {
    note: "Folding bipod with five leg positions; this version ships without a clamp.",
  },
  source: src(
    "https://www.primaryarms.com/atlas-psr-standard-height-bipod-no-clamp-bt46-nc",
    "Primary Arms",
    "retailer",
    "Atlas BT46-NC PSR Bipod No Clamp"
  ),
  specs: [{ label: "Leg positions", value: "5 (0, 45, 90, 135, 180 degrees)" }],
});

add({
  id: "bx-atlas-bt46-lw17",
  platform: "bolt",
  slot: "bipod",
  brand: "B&T Industries (Atlas)",
  name: "Atlas BT46-LW17 PSR bipod with American Defense AD-170S lever",
  category: "bipod",
  visual: {
    note: "Atlas PSR bipod with a quick-detach Picatinny lever mount.",
  },
  source: src(
    "https://www.primaryarms.com/atlas-standard-height-bipod-with-american-defense-170-s-lever-bt46-lw17",
    "Primary Arms",
    "retailer",
    "Atlas standard height bipod with American Defense 170-S lever, BT46-LW17"
  ),
  specs: [
    {
      label: "Height range",
      value: "About 5 to 9 in (retailer listings vary)",
    },
  ],
});

add({
  id: "bx-mdt-ckye-pod-gen2",
  platform: "bolt",
  slot: "bipod",
  brand: "MDT",
  name: "MDT Ckye-Pod Gen 2 single pull standard bipod",
  category: "bipod",
  visual: {
    note: "Competition bipod with spiked feet and wide cant and pan range.",
  },
  source: src(
    "https://www.sportsmans.com/shooting-gear-gun-supplies/shooting-equipment/bipods-tripods-shooting-sticks/mdt-ckye-pod-gen-2-singe-pull-standard-bipod-with-btc-attachment-head/p/1790909",
    "Sportsman's Warehouse",
    "retailer",
    "MDT Ckye-Pod Gen 2 single pull standard bipod with BTC attachment head"
  ),
});

/* ------------------------------------------------------------------ */
/* Lever action                                                        */
/* ------------------------------------------------------------------ */

add({
  id: "lx-xs-lever-rail-336",
  platform: "lever",
  slot: "rail",
  brand: "XS Sights",
  name: "XS Sights Lever Rail for Marlin 336 and 308MX",
  category: "optic.mount",
  visual: {
    color: "black",
    note: "Anodised aluminium rail that sits over the receiver.",
  },
  madeFor: ["marlin.1895"],
  source: src(
    "https://palmettostatearmory.com/xs-sights-lever-rail-rail-fits-marlin-336-and-308mx-black-anodized.html",
    "Palmetto State Armory",
    "retailer",
    "XS Sights Lever Rail, fits Marlin 336 and 308MX, black anodized"
  ),
  extraSources: [
    src(
      "https://www.xssights.com/Products.aspx?CAT=8535",
      "XS Sights",
      "manufacturer",
      "Marlin Firearms"
    ),
  ],
  fitments: [
    {
      target: "Marlin octagon-barrel rifles",
      state: "incompatible",
      statement:
        "Listings say the lever rail does not fit Marlins with an octagon barrel.",
      source: src(
        "https://www.tractorsupply.com/tsc/product/xs-sights-marlin-lever-rail-for-marlin-336-308mx-lever-action-black-anodized-aluminum",
        "Tractor Supply",
        "retailer",
        "XS Sights Marlin Lever Rail for Marlin 336 308MX"
      ),
    },
  ],
  inferred:
    "madeFor uses the Marlin family id; the 1895 family id may not cover the 336.",
});

add({
  id: "lx-xs-lever-rail-1895",
  platform: "lever",
  slot: "rail",
  brand: "XS Sights",
  name: "XS Sights Lever Rail for Marlin 1895 (.45-70, .450, .444)",
  category: "optic.mount",
  visual: {
    color: "black",
    note: "Anodised aluminium rail over the receiver.",
  },
  madeFor: ["marlin.1895"],
  source: src(
    "https://palmettostatearmory.com/xs-sights-lever-rail-rail-fits-marlin-1895-45-70-450-444-black-anodized.html",
    "Palmetto State Armory",
    "retailer",
    "XS Sights Lever Rail, fits Marlin 1895 .45-70, .450, .444, black anodized"
  ),
});

add({
  id: "lx-chisel-marlin-stock",
  platform: "lever",
  slot: "stock",
  brand: "Chisel Machining",
  name: "Chisel Machining Marlin lever action aluminium stock",
  category: "stock",
  visual: { note: "CNC-machined 6061 aluminium buttstock with pistol grip." },
  madeFor: ["marlin.1895"],
  source: src(
    "https://www.midwestgunworks.com/page/mgwi/prod/mapgs",
    "Midwest Gun Works",
    "retailer",
    "Chisel Machining Marlin Lever Action Aluminum Stock"
  ),
  specs: [
    { label: "Material", value: "6061 aluminium" },
    { label: "Listed fit", value: "Marlin 336, 1894, 1895" },
  ],
});

add({
  id: "lx-midwest-1895-sight-system",
  platform: "lever",
  slot: "forend",
  brand: "Midwest Industries",
  name: "Midwest Industries Marlin 1895 M-LOK extended sight system, .30-30",
  category: "handguard",
  visual: {
    note: "M-LOK handguard with an extended sight rail, replacing the factory forward cap.",
  },
  madeFor: ["marlin.1895"],
  source: src(
    "https://www.primaryarms.com/midwest-industries-marlin-1895-m-lok-extended-sight-system-30-30",
    "Primary Arms",
    "retailer",
    "Midwest Industries Marlin 1895 M-LOK Extended Sight System - .30-30"
  ),
  extraSources: [
    src(
      "https://www.offgridweb.com/gear/new-midwest-industries-marlin-1895-handguard-extended-sight-system/amp/",
      "Off Grid Web",
      "other",
      "New: Midwest Industries Marlin 1895 Handguard & Extended Sight System"
    ),
  ],
  fitments: [
    {
      target: "Marlin 1895CB and 336Y",
      state: "incompatible",
      statement:
        "Designed for variants with forward handguard caps; it does not fit the 1895CB or 336Y.",
      source: src(
        "https://www.offgridweb.com/gear/new-midwest-industries-marlin-1895-handguard-extended-sight-system/amp/",
        "Off Grid Web",
        "other",
        "New: Midwest Industries Marlin 1895 Handguard & Extended Sight System"
      ),
    },
  ],
});

/* ------------------------------------------------------------------ */
/* Rimfire (Ruger 10/22)                                               */
/* ------------------------------------------------------------------ */

add({
  id: "rx-magpul-x22-backpacker",
  platform: "rimfire",
  slot: "stock",
  brand: "Magpul",
  name: "Magpul X-22 Backpacker stock for Ruger 10/22 Takedown",
  category: "stock",
  visual: {
    lengthIn: 13.75,
    color: "black",
    note: "Takedown-specific stock with storage for the barrel assembly; the length figure is length of pull.",
  },
  madeFor: ["ruger.1022"],
  source: src(
    "https://magpul.com/firearm-accessories/hunterx-22backpackerstock-ruger10-22takedown.html",
    "Magpul",
    "manufacturer",
    "X-22 Backpacker Stock - Ruger 10/22 Takedown"
  ),
  mfrRetailerId: "magpul",
  specs: [
    { label: "Length of pull", value: "13.75 in" },
    { label: "Weight", value: "18.25 oz" },
  ],
  fitments: [
    {
      target: "Ruger 10/22 Takedown",
      state: "confirmed",
      statement:
        "Listed as compatible with factory Ruger 10/22 Takedown .22 LR receivers.",
      source: src(
        "https://magpul.com/firearm-accessories/hunterx-22backpackerstock-ruger10-22takedown.html",
        "Magpul",
        "manufacturer",
        "X-22 Backpacker Stock"
      ),
    },
  ],
});

add({
  id: "rx-tacsol-xring-165-bull-sights",
  platform: "rimfire",
  slot: "barrel",
  brand: "Tactical Solutions",
  name: "Tactical Solutions X-Ring .22 LR 16.5 in bull barrel with sights, Ruger 10/22",
  category: "barrel",
  visual: {
    lengthIn: 16.5,
    note: "Lightweight bull-profile barrel with open sights.",
  },
  madeFor: ["ruger.1022"],
  source: src(
    "https://www.primaryarms.com/tacsol-x-ring-22-lr-16-5-in-10-22-barrel-with-sights",
    "Primary Arms",
    "retailer",
    'TacSol X-Ring .22 LR 16.5" 10/22 Bull Barrel - With Sights'
  ),
  extraSources: [
    src(
      "https://www.shootingillustrated.com/content/ruger-10-22-upgrade-tacsol-open-sight-x-ring-barrel",
      "Shooting Illustrated",
      "other",
      "Ruger 10/22 Upgrade: TacSol Open Sight X-Ring Barrel"
    ),
  ],
});

add({
  id: "rx-tacsol-xring-165-threaded-fluted",
  platform: "rimfire",
  slot: "barrel",
  brand: "Tactical Solutions",
  name: "Tactical Solutions X-Ring 16.5 in threaded fluted barrel, Ruger 10/22, OD green",
  category: "barrel",
  visual: {
    lengthIn: 16.5,
    color: "OD green",
    note: "Fluted lightweight barrel with a threaded muzzle.",
  },
  madeFor: ["ruger.1022"],
  source: src(
    "https://www.primaryarms.com/tacsol-x-ring-16-5-in-threaded-fluted-10-22-barrel-od-green",
    "Primary Arms",
    "retailer",
    "TacSol X-Ring 16.5 in Threaded Fluted 10/22 Barrel - OD Green"
  ),
  regulatory: ["barrel.threaded"],
});

add({
  id: "rx-tacsol-xring-165-takedown",
  platform: "rimfire",
  slot: "barrel",
  brand: "Tactical Solutions",
  name: "Tactical Solutions X-Ring 16.5 in .22 LR tapered barrel for 10/22 Takedown",
  category: "barrel",
  visual: {
    lengthIn: 16.5,
    note: "Tapered lightweight barrel made for the takedown receiver.",
  },
  madeFor: ["ruger.1022"],
  source: src(
    "https://www.primaryarms.com/tacsol-x-ring-16-5-in-22-lr-tapered-barrel-for-10-22-takedown",
    "Primary Arms",
    "retailer",
    "TacSol X-Ring 16.5 in .22 LR Tapered Barrel for 10/22 Takedown"
  ),
});

add({
  id: "rx-ruger-bx-25x2",
  platform: "rimfire",
  slot: "magazine",
  brand: "Ruger",
  name: "Ruger BX-25x2 50-round magazine",
  category: "magazine",
  visual: {
    capacity: 50,
    color: "black",
    note: "Two 25-round magazines joined side by side.",
  },
  madeFor: ["ruger.1022"],
  source: src(
    "https://gunmagwarehouse.com/ruger-bx-25x2-10-22-22lr-50-round-factory-magazine.html",
    "Gun Mag Warehouse",
    "retailer",
    "Ruger BX-25x2 10/22 .22LR 50-Round Factory Magazine"
  ),
  specs: [{ label: "Feed lips", value: "Stainless steel" }],
  fitments: [
    {
      target: "ruger.1022",
      state: "confirmed",
      statement:
        "Described as fitting the 10/22, SR-22, 22 Charger, American Rimfire and 77/22.",
      source: src(
        "https://gunmagwarehouse.com/ruger-bx-25x2-10-22-22lr-50-round-factory-magazine.html",
        "Gun Mag Warehouse",
        "retailer",
        "Ruger BX-25x2 10/22 .22LR 50-Round Factory Magazine"
      ),
    },
  ],
});

add({
  id: "rx-butler-creek-steel-lips-25",
  platform: "rimfire",
  slot: "magazine",
  brand: "Butler Creek",
  name: "Butler Creek Steel Lips 25-round 10/22 magazine",
  category: "magazine",
  visual: {
    capacity: 25,
    color: "clear or smoke",
    note: "Polymer body with stainless feed lips.",
  },
  madeFor: ["ruger.1022"],
  source: src(
    "https://gunmagwarehouse.com/butler-creek-steel-lips-22lr-10-22-25-round-magazine.html",
    "Gun Mag Warehouse",
    "retailer",
    "Butler Creek Steel Lips .22LR 10/22 25-Round Magazine"
  ),
});

/* ------------------------------------------------------------------ */

const listingFor = (p: Part): NonNullable<Research["listings"]> => {
  const s = p.source;
  if (s.kind === "manufacturer" && p.mfrRetailerId) {
    return [
      {
        retailerId: p.mfrRetailerId,
        kind: "manufacturer-page",
        url: s.url,
        title: s.title,
        foundBy: AGENT,
        checkedAt: TODAY,
      },
    ];
  }
  const rid = RETAILER_IDS[s.publisher];
  if (s.kind === "retailer" && rid) {
    return [
      {
        retailerId: rid,
        kind: "product-page",
        url: s.url,
        title: s.title,
        foundBy: AGENT,
        checkedAt: TODAY,
      },
    ];
  }
  return [];
};

export const PARTS_LONGGUN: z.input<typeof PartProposal>[] = PARTS.map((p) => ({
  id: p.id,
  platform: p.platform,
  slot: p.slot,
  brand: p.brand,
  name: p.name,
  category: p.category,
  visual: p.visual ?? {},
  madeFor: p.madeFor ?? [],
}));

export const RESEARCH_PARTS_LONGGUN: z.input<typeof ProductResearch>[] =
  PARTS.map((p) => ({
    productId: p.id,
    ...(p.sku ? { sku: p.sku } : {}),
    ...(p.msrpUsd ? { msrpUsd: p.msrpUsd, msrpSource: p.source } : {}),
    fitments: p.fitments ?? [],
    specs: (p.specs ?? []).map((s) => ({ ...s, source: p.source })),
    regulatory: p.regulatory ?? [],
    sources: [p.source, ...(p.extraSources ?? [])],
    listings: listingFor(p),
    lastVerified: TODAY,
    ...(p.inferred ? { inferred: p.inferred } : {}),
  }));
