import { accessory } from "../geometry/accessories";
import * as ak from "../geometry/ak";
import { type MatKey, memo, type PartGeo, type Vec3 } from "../geometry/kit";
import type {
  Assembly,
  Build,
  BuildNote,
  PartInstance,
  PlatformDef,
  Product,
  SlotDef,
} from "../types";
import { FOREGRIPS, RIFLE_LIGHTS, RIFLE_OPTICS, tag } from "./shared";

/* ------------------------------------------------------------------ */
/* catalog                                                             */
/* ------------------------------------------------------------------ */

const handguards: Product[] = tag(
  [
    {
      id: "ak-hg-wood",
      brand: "Mil-spec",
      name: "AKM wood handguard set",
      price: 60,
      blurb:
        "The classic upper and lower in laminated wood, with the palm swells of the AKM lower.",
      p: { style: "wood" },
    },
    {
      id: "ak-hg-moe",
      brand: "Magpul",
      name: "MOE AK Hand Guard",
      price: 40,
      blurb:
        "Polymer upper and lower that drop into the factory retainers, with a hand stop at the front and ribbed sides.",
      p: { style: "moe" },
    },
    {
      id: "ak-hg-mlok",
      brand: "Midwest Industries",
      name: "AK Handguard, M-LOK",
      price: 190,
      blurb:
        "Aluminium lower with M-LOK slots on three sides and an upper with a full-length Picatinny rail over the gas tube.",
      tags: ["mlok", "rail"],
      p: { style: "mlok" },
    },
    {
      id: "ak-hg-mlok-long",
      brand: "Factory",
      name: "Long M-LOK handguard",
      price: 230,
      blurb:
        "Extended aluminium handguard that runs over the gas block for a longer rail; needs a 16.3 inch or longer barrel.",
      tags: ["mlok", "rail", "long"],
      p: { style: "mlok-long" },
    },
    {
      id: "ak-hg-quad",
      brand: "Factory",
      name: "Aluminium quad-rail handguard",
      price: 120,
      blurb:
        "Drop-in lower with Picatinny rails at 3, 6 and 9 o'clock and a railed upper, so lights and grips clamp straight on.",
      tags: ["rail", "quad"],
      p: { style: "quad" },
    },
    {
      id: "ak-hg-plum",
      brand: "Factory",
      name: "Plum polymer handguard set",
      price: 45,
      blurb:
        "Classic-shape upper and lower moulded in the red-brown of Soviet-era furniture.",
      p: { style: "wood", mat: "bakelite" },
    },
  ],
  { category: "handguard", requires: ["ak.akm"] }
);

const barrels: Product[] = tag(
  [
    {
      id: "ak-bbl-125",
      regulatory: ["nfa.short-barrel", "barrel.threaded"],
      brand: "Factory",
      name: "12.5 inch barrel with combination gas block and front sight",
      price: 260,
      blurb:
        "Short barrel with an AK-104/105 style front sight on the gas block. Under 16 inches, so the legal category of the build changes.",
      tags: ["short"],
      p: { lengthIn: 12.5, size: "compact", heavy: false },
    },
    {
      id: "ak-bbl-145",
      regulatory: ["nfa.short-barrel", "barrel.threaded"],
      brand: "Factory",
      name: "14.5 inch barrel with combination gas block and front sight",
      price: 260,
      blurb:
        "Carbine-length barrel with the front sight on the gas block and bare barrel ahead of it.",
      tags: ["short"],
      p: { lengthIn: 14.5, size: "compact", heavy: false },
    },
    {
      id: "ak-bbl-163",
      regulatory: ["barrel.threaded"],
      brand: "Factory",
      name: "16.3 inch barrel",
      price: 240,
      blurb:
        "The standard 415 mm chrome-lined AKM barrel with its separate gas block and front sight tower.",
      p: { lengthIn: 16.3, size: "full", heavy: false },
    },
    {
      id: "ak-bbl-23",
      regulatory: ["barrel.threaded"],
      brand: "Factory",
      name: "23 inch heavy barrel",
      price: 340,
      blurb:
        "Long, thick RPK-style barrel that runs cooler and gives the most velocity; the front sight moves out to the muzzle.",
      tags: ["long"],
      p: { lengthIn: 23, size: "long", heavy: true },
    },
  ],
  { category: "barrel", requires: ["ak.akm"] }
);

const stocks: Product[] = tag(
  [
    {
      id: "ak-st-wood",
      brand: "Mil-spec",
      name: "AKM fixed wood stock",
      price: 70,
      blurb:
        "The original fixed buttstock with a steel butt plate and cleaning kit trap door.",
      p: { style: "wood" },
    },
    {
      id: "ak-st-moe",
      brand: "Magpul",
      name: "MOE AK Stock",
      price: 90,
      blurb:
        "Polymer drop-in for fixed-stock receivers with a slightly longer pull, rubber butt pad and storage inside.",
      p: { style: "moe" },
    },
    {
      id: "ak-st-zhukov",
      brand: "Magpul",
      name: "Zhukov-S Stock",
      price: 120,
      blurb:
        "Side-folding stock that fits a fixed-stock receiver, with a straighter comb that suits a raised optic.",
      tags: ["folding"],
      regulatory: ["stock.folding-or-telescoping"],
      p: { style: "zhukov" },
    },
    {
      id: "ak-st-triangle",
      brand: "Mil-spec",
      name: "Triangle side-folding stock",
      price: 110,
      blurb:
        "Welded steel frame that folds to the side, the Eastern Bloc paratrooper look.",
      tags: ["folding", "trunnion"],
      regulatory: ["stock.folding-or-telescoping"],
      p: { style: "triangle" },
    },
    {
      id: "ak-st-under",
      brand: "Factory",
      name: "AKMS-pattern underfolding stock",
      price: 120,
      blurb:
        "Two stamped struts and a curved butt plate that swing down and forward under the receiver.",
      tags: ["folding", "trunnion"],
      regulatory: ["stock.folding-or-telescoping"],
      p: { style: "under" },
    },
    {
      id: "ak-st-leftfold",
      brand: "Factory",
      name: "Polymer left-side folding stock",
      price: 110,
      blurb:
        "AK-74M pattern solid polymer stock with a long lightening slot that folds along the left side.",
      tags: ["folding"],
      regulatory: ["stock.folding-or-telescoping"],
      p: { style: "leftfold" },
    },
    // AR-pattern stocks ride on a buffer tube behind a stock adapter
    {
      id: "st-m4",
      brand: "Mil-spec",
      name: "M4 waffle stock",
      price: 35,
      blurb:
        "Basic six-position collapsible stock on the adapter's buffer tube.",
      tags: ["ar"],
      requires: ["ar15.receiver-extension.milspec"],
      regulatory: ["stock.folding-or-telescoping"],
      p: { style: "ar", ar: "m4" },
    },
    {
      id: "st-ctr",
      brand: "Magpul",
      name: "CTR carbine stock",
      price: 70,
      blurb:
        "Collapsible stock with a friction lock that takes out the wobble.",
      tags: ["ar"],
      requires: ["ar15.receiver-extension.milspec"],
      regulatory: ["stock.folding-or-telescoping"],
      p: { style: "ar", ar: "ctr" },
    },
    {
      id: "st-sopmod",
      brand: "B5 Systems",
      name: "Enhanced SOPMOD",
      price: 100,
      blurb: "Wide, sloped cheek weld with sealed storage tubes.",
      tags: ["ar"],
      requires: ["ar15.receiver-extension.milspec"],
      regulatory: ["stock.folding-or-telescoping"],
      p: { style: "ar", ar: "sopmod" },
    },
  ],
  { category: "stock", requires: ["ak.akm"] }
);

const adapters: Product[] = tag(
  [
    {
      id: "kx-sa-jmac-45",
      brand: "JMAC Customs",
      name: "Buffer Tube Adapter for 4.5mm Folding AKs",
      price: 90,
      blurb:
        "Compact machined block at the back of the receiver threaded for an AR-pattern buffer tube.",
      p: { style: "tube45" },
    },
    {
      id: "kx-sa-jmac-rsa",
      brand: "JMAC Customs",
      name: "RSA-AKM-NTR 1913 Stock/Brace Adapter for AKM/74",
      price: 110,
      blurb:
        "Rear trunnion adapter that folds and presents a 1913 face; shown with a buffer tube for an AR-pattern stock.",
      p: { style: "rsa" },
    },
    {
      id: "kx-sa-jmac-sam7sf",
      brand: "JMAC Customs",
      name: "Folding Stock/Brace Mount SAM7SF AK",
      price: 100,
      blurb:
        "Folding mount with a 1913 face, shown carrying a buffer tube and AR-pattern stock.",
      p: { style: "sam" },
    },
    {
      id: "kx-sa-samson-1913",
      brand: "Samson",
      name: "AK-47 1913 Rear Trunnion Folding Stock Adapter",
      price: 100,
      blurb:
        "Replaces the fixed stock attachment with a folding hinge and a 1913 face.",
      p: { style: "samson" },
    },
    {
      id: "kx-sa-dma-xts",
      brand: "DMA Inc.",
      name: "XTS AK-47 Folding Stock Adapter",
      price: 60,
      blurb:
        "Polymer folding adapter that takes an AR-pattern buffer tube and stock.",
      p: { style: "dma" },
    },
    {
      id: "kx-sa-hogue-mak2",
      brand: "Hogue",
      name: "MAK2 AK to AR-15/M16/M4 Folding Stock Adaptor",
      price: 80,
      blurb:
        "Folding adapter with a big release button that lets an AR-15 stock fold along the AK.",
      p: { style: "hogue" },
    },
    {
      id: "kx-sa-utg",
      brand: "Leapers UTG",
      name: "AK-47 Stock Adapter, converts retractable stocks to side folding",
      price: 50,
      blurb:
        "Side-folding adapter for a retractable AR-pattern stock, hinged on the left.",
      p: { style: "utg" },
    },
  ],
  {
    category: "stock",
    requires: ["ak.akm"],
    regulatory: ["stock.folding-or-telescoping"],
  }
);

const grips: Product[] = tag(
  [
    {
      id: "ak-gr-wood",
      brand: "Mil-spec",
      name: "AKM wood pistol grip",
      price: 25,
      blurb: "Slim hardwood grip, finished to match the stock.",
      p: { style: "wood" },
    },
    {
      id: "ak-gr-bakelite",
      brand: "Mil-spec",
      name: "Bakelite-style pistol grip",
      price: 20,
      blurb: "Grooved grip in the red-brown phenolic colour of Soviet rifles.",
      p: { style: "bakelite" },
    },
    {
      id: "ak-gr-moe",
      brand: "Magpul",
      name: "MOE AK Grip",
      price: 25,
      blurb:
        "Fuller polymer grip with a gentler angle and a textured front strap.",
      p: { style: "moe" },
    },
    {
      id: "ak-gr-uspalm",
      brand: "US Palm",
      name: "AK Pistol Grip",
      price: 25,
      blurb: "Chunky grip with a palm swell and textured side panels.",
      p: { style: "uspalm" },
    },
    {
      id: "ak-gr-moeplus",
      brand: "Magpul",
      name: "MOE AK+ Grip",
      price: 30,
      blurb: "The MOE AK shape with a grippy rubber overmould.",
      p: { style: "moe", mat: "rubber" },
    },
    {
      id: "ak-gr-k2",
      brand: "Magpul",
      name: "MOE-K2 AK Grip",
      price: 25,
      blurb:
        "Near-vertical grip that suits a squared-up stance and a short length of pull.",
      p: { style: "k2" },
    },
    {
      id: "ak-gr-finger",
      brand: "Factory",
      name: "Finger-groove rubber grip",
      price: 25,
      blurb: "Soft rubber grip with moulded finger grooves down the front.",
      p: { style: "finger" },
    },
  ],
  { category: "grip.rear", requires: ["ak.akm"] }
);

const muzzles: Product[] = tag(
  [
    {
      id: "ak-mz-slant",
      brand: "Mil-spec",
      name: "AKM slant brake",
      price: 15,
      blurb:
        "Short brake cut at an angle so muzzle gas pushes the barrel down against climb.",
      p: { style: "slant" },
    },
    {
      id: "ak-mz-74",
      brand: "Mil-spec",
      name: "AK-74 style muzzle brake",
      price: 40,
      blurb:
        "Long two-chamber brake with big side windows; noticeably flatter recoil, louder to the side.",
      p: { style: "ak74" },
    },
    {
      id: "ak-mz-flash",
      brand: "Mil-spec",
      name: "AK-104 style flash hider",
      price: 35,
      blurb:
        "Slotted flash hider that keeps the shooter's view clear at night.",
      p: { style: "flash" },
    },
    {
      id: "ak-mz-can",
      category: "muzzle.suppressor",
      regulatory: ["nfa.suppressor"],
      brand: "Dead Air",
      name: "Sandman-S suppressor",
      price: 1000,
      blurb:
        "Rugged .30 calibre suppressor, shown on a 14x1 left-hand thread adapter.",
      tags: ["nfa"],
      p: { style: "suppressor" },
    },
    {
      id: "kx-mz-lbe-slant",
      regulatory: ["barrel.threaded"],
      brand: "LBE Unlimited",
      name: "AK-47 Slant Brake, 14x1 LH",
      price: 15,
      blurb: "The classic slanted-cut AKM brake.",
      p: { style: "slant" },
    },
    {
      id: "kx-mz-lbe-74",
      regulatory: ["barrel.threaded"],
      brand: "LBE Unlimited",
      name: "AK-74 Brake for the AK-47, 14x1 LH",
      price: 30,
      blurb:
        "The long two-chamber AK-74 brake made to thread onto a 7.62x39 rifle.",
      p: { style: "ak74" },
    },
    {
      id: "kx-mz-lbe-modern",
      regulatory: ["barrel.threaded"],
      brand: "LBE Unlimited",
      name: "Modern AK-47 Muzzle Brake, 14x1 LH",
      price: 30,
      blurb:
        "Cylindrical brake with side slots and top ports to hold the muzzle flat.",
      p: { style: "modern" },
    },
    {
      id: "kx-mz-lantac-drakon",
      regulatory: ["barrel.threaded"],
      brand: "LANTAC",
      name: "AK-47 Drakon Muzzle Brake, nitride black, 14x1 LH",
      price: 120,
      blurb:
        "Stout ported brake with three big side ports per side and top vents.",
      p: { style: "drakon" },
    },
    {
      id: "kx-mz-century-draco",
      regulatory: ["barrel.threaded"],
      brand: "Century Arms",
      name: "AK Draco Dual Port Muzzle Brake, 7.62x39 and 9mm, 14x1 LH",
      price: 25,
      blurb: "Simple brake with two large ports on each side.",
      p: { style: "dualport" },
    },
    {
      id: "kx-mz-mi-ak12",
      regulatory: ["barrel.threaded"],
      brand: "Midwest Industries",
      name: "AK12 Muzzle Brake, M14x1 LH",
      price: 80,
      blurb:
        "AK-12 pattern brake with wide lateral windows and an open front chamber.",
      p: { style: "ak12" },
    },
    {
      id: "ak-mz-booster",
      regulatory: ["barrel.threaded"],
      brand: "Factory",
      name: "Krinkov-style booster",
      price: 40,
      blurb:
        "Bell-mouthed expansion chamber that keeps a short barrel cycling and tames its flash.",
      p: { style: "booster" },
    },
  ],
  { category: "muzzle.device", requires: ["thread.14x1lh"] }
);

const HICAP = ["magazine.over-10", "magazine.over-15"] as Product["regulatory"];

const magazines: Product[] = tag(
  [
    {
      id: "ak-mag-steel30",
      regulatory: HICAP,
      brand: "Mil-spec",
      name: "Steel 30-round magazine",
      price: 30,
      blurb: "Ribbed stamped-steel magazine with the unmistakable AK curve.",
      specs: [["Capacity", "30"]],
      tags: ["hicap"],
      p: { style: "steel", rounds: 30, mat: "metal" },
    },
    {
      id: "kx-mag-pmag30-genm3",
      regulatory: HICAP,
      brand: "Magpul",
      name: "PMAG 30 AK/AKM GEN M3",
      price: 25,
      blurb:
        "Third-generation polymer AK magazine with a raised grip panel and textured lower body.",
      tags: ["hicap"],
      p: { style: "pmagm3", rounds: 30, mat: "polymer" },
    },
    {
      id: "ak-mag-steel20",
      regulatory: HICAP,
      brand: "Factory",
      name: "Steel 20-round magazine",
      price: 28,
      blurb:
        "Shorter steel magazine that clears the bench and prone positions.",
      tags: ["hicap"],
      p: { style: "steel", rounds: 20, mat: "metal" },
    },
    {
      id: "ak-mag-steel40",
      regulatory: HICAP,
      brand: "Factory",
      name: "Steel 40-round magazine",
      price: 40,
      blurb: "RPK-length steel magazine with a long, deep curve.",
      tags: ["hicap"],
      p: { style: "steel", rounds: 40, mat: "metal" },
    },
    {
      id: "ak-mag-drum75",
      regulatory: HICAP,
      brand: "Factory",
      name: "75-round drum",
      price: 120,
      blurb:
        "Heavy steel drum on a short feed tower, wound from the key on its left face.",
      tags: ["hicap"],
      p: { style: "drum", rounds: 75, mat: "steel" },
    },
    {
      id: "ak-mag-545",
      regulatory: HICAP,
      requires: [],
      brand: "Factory",
      name: "AK-74 pattern 30-round 5.45x39 magazine",
      price: 25,
      blurb:
        "The straighter AK-74 magazine, for 5.45x39 rifles only; it will not feed 7.62x39.",
      tags: ["hicap", "545"],
      p: { style: "ak74", rounds: 30, mat: "polymer" },
    },
    {
      id: "ak-mag-pmag30",
      regulatory: HICAP,
      brand: "Magpul",
      name: "PMAG 30 AK/AKM MOE",
      price: 18,
      blurb: "Light polymer 30-round magazine with a textured lower body.",
      specs: [["Capacity", "30"]],
      tags: ["hicap"],
      p: { style: "pmag", rounds: 30, mat: "polymer" },
    },
    {
      id: "ak-mag-plum30",
      regulatory: HICAP,
      brand: "Magpul",
      name: "PMAG 30 AK/AKM MOE, Plum",
      price: 18,
      blurb:
        "The same PMAG moulded in a red-brown that matches a bakelite-era rifle.",
      specs: [["Capacity", "30"]],
      tags: ["hicap"],
      p: { style: "pmag", rounds: 30, mat: "bakelite" },
    },
    {
      id: "ak-mag-steel10",
      brand: "Mil-spec",
      name: "Steel 10-round magazine",
      price: 25,
      blurb:
        "Short steel magazine for restricted states, hunting and the bench.",
      specs: [["Capacity", "10"]],
      p: { style: "steel", rounds: 10, mat: "metal" },
    },
  ],
  { category: "magazine", requires: ["ak.mag.762"] }
);

const triggers: Product[] = tag(
  [
    {
      id: "ak-tr-std",
      brand: "Mil-spec",
      name: "Standard AKM trigger",
      price: 30,
      blurb: "Curved single-hook trigger with the long, gritty AK pull.",
      p: { enhanced: false, mat: "steel" },
    },
    {
      id: "ak-tr-alg",
      brand: "ALG Defense",
      name: "AKT Enhanced Trigger",
      price: 75,
      blurb:
        "Drop-in replacement with a smoother, lighter pull and a straighter blade.",
      p: { enhanced: true, mat: "steelBright" },
    },
    {
      id: "ak-tr-flat",
      brand: "Factory",
      name: "Flat-blade trigger",
      price: 60,
      blurb: "Straight, flat-faced blade for a consistent finger position.",
      p: { enhanced: false, flat: true, mat: "steel" },
    },
  ],
  { category: "trigger", requires: ["ak.akm"] }
);

// red dots and holographic sights only: they sit on the side mount at any eye relief
const optics = RIFLE_OPTICS.filter((o) => o.tags?.includes("dot"));

const dustCovers: Product[] = tag(
  [
    {
      id: "ak-dc-std",
      brand: "Factory",
      name: "Stamped top cover",
      price: 25,
      blurb: "The ribbed sheet-steel AKM dust cover.",
      p: { style: "std" },
    },
    {
      id: "ak-dc-rail",
      brand: "Factory",
      name: "Railed top cover",
      price: 60,
      blurb:
        "Top cover with a Picatinny rail along it: a second place for an optic, though a cover can shift a little each time it comes off.",
      tags: ["rail"],
      p: { style: "rail" },
    },
    {
      id: "ak-dc-tws",
      brand: "Texas Weapon Systems",
      name: "Dog Leg Rail Gen 3",
      price: 150,
      blurb:
        "Railed cover that hinges on the rear sight block and locks at the back, so an optic on it holds zero.",
      tags: ["rail"],
      p: { style: "tws" },
    },
  ],
  { category: "optic.mount", requires: ["ak.akm"] }
);

const opticMounts: Product[] = tag(
  [
    {
      id: "ak-om-side",
      brand: "Factory",
      name: "Side-rail optic mount",
      price: 70,
      blurb:
        "Clamps to the dovetail rail on the left of the receiver and bridges the top cover with a Picatinny rail.",
      requires: ["ak.side-rail"],
      p: { style: "side" },
    },
    {
      id: "ak-om-ultimak",
      brand: "UltiMAK",
      name: "M1-B Optic Mount",
      price: 130,
      blurb:
        "Gas tube with a short rail in place of the upper handguard, carrying a red dot forward in the scout position.",
      p: { style: "ultimak" },
    },
  ],
  { category: "optic.mount", requires: ["ak.akm"] }
);

const safeties: Product[] = tag(
  [
    {
      id: "ak-sf-std",
      brand: "Factory",
      name: "Standard safety lever",
      price: 15,
      blurb: "The long stamped AKM safety lever.",
      p: { style: "std" },
    },
    {
      id: "ak-sf-notch",
      brand: "Factory",
      name: "Safety lever with bolt hold-open notch",
      price: 30,
      blurb:
        "A notch in the top edge catches the charging handle so the bolt can be locked back.",
      p: { style: "notch" },
    },
    {
      id: "ak-sf-tab",
      brand: "Factory",
      name: "Extended-tab safety lever with hold-open notch",
      price: 45,
      blurb:
        "Bigger finger paddle for working the safety without leaving the grip, plus the hold-open notch.",
      p: { style: "tab" },
    },
  ],
  { category: "action.part", requires: ["ak.akm"] }
);

const knobs: Product[] = tag(
  [
    {
      id: "ak-ch-round",
      brand: "Factory",
      name: "Extended charging handle knob",
      price: 25,
      blurb: "Screw-on knurled extension that makes the handle easier to grab.",
      p: { style: "round" },
    },
    {
      id: "ak-ch-paddle",
      brand: "Factory",
      name: "Oversized charging handle paddle",
      price: 35,
      blurb: "Wide flat paddle that can be swept with the edge of the hand.",
      p: { style: "paddle" },
    },
  ],
  { category: "action.part", requires: ["ak.akm"] }
);

const slings: Product[] = tag(
  [
    {
      id: "ak-sl-canvas",
      brand: "Factory",
      name: "Canvas AK sling",
      price: 15,
      blurb:
        "Plain canvas strap with a steel buckle, in the colour of the furniture.",
      p: { style: "canvas" },
    },
    {
      id: "ak-sl-ms1",
      brand: "Magpul",
      name: "MS1 Sling",
      price: 50,
      blurb: "Two-point nylon sling with a quick-adjust slider.",
      p: { style: "ms1" },
    },
    {
      id: "ak-sl-vcas",
      brand: "Blue Force Gear",
      name: "Vickers Combat Applications Sling",
      price: 55,
      blurb: "Padded two-point sling with a pull tab for fast length changes.",
      p: { style: "vcas" },
    },
  ],
  { category: "sling", requires: [] }
);

const CORE = "Core parts";
const SIGHTS = "Optics";
const ACCS = "Lights & grips";
const CONTROLS = "Controls";

const slots: SlotDef[] = [
  {
    id: "handguard",
    offers: ["ak.akm"],
    label: "Handguard",
    section: CORE,
    options: handguards,
    defaultId: "ak-hg-wood",
    optional: false,
  },
  {
    id: "stock",
    offers: ["ak.akm"],
    label: "Stock",
    section: CORE,
    options: stocks,
    defaultId: "ak-st-wood",
    optional: false,
    hint: "AR-pattern stocks need a stock adapter, which is added with them.",
  },
  {
    id: "grip",
    offers: ["ak.akm"],
    label: "Pistol grip",
    section: CORE,
    options: grips,
    defaultId: "ak-gr-wood",
    optional: false,
  },
  {
    id: "muzzle",
    offers: ["thread.14x1lh"],
    label: "Muzzle device",
    section: CORE,
    options: muzzles,
    defaultId: "ak-mz-slant",
    optional: false,
    hint: "Threads onto the M14x1 left-hand muzzle threads, held by the detent in the front sight block.",
  },
  {
    id: "magazine",
    offers: ["ak.mag.762"],
    label: "Magazine",
    section: CORE,
    options: magazines,
    defaultId: "ak-mag-steel30",
    optional: true,
  },
  {
    id: "trigger",
    offers: ["ak.akm"],
    label: "Trigger",
    section: CORE,
    options: triggers,
    defaultId: "ak-tr-std",
    optional: false,
  },
  {
    id: "optic",
    offers: ["ak.side-rail", "picatinny"],
    label: "Optic",
    section: SIGHTS,
    options: optics,
    defaultId: null,
    optional: true,
    hint: "Fitted on a side-rail mount that clamps to the left of the receiver, so the top cover still comes off.",
  },
  {
    id: "light",
    offers: ["mlok", "picatinny"],
    label: "Weapon light",
    section: ACCS,
    options: RIFLE_LIGHTS,
    defaultId: null,
    optional: true,
  },
  {
    id: "foregrip",
    offers: ["mlok", "picatinny"],
    label: "Foregrip",
    section: ACCS,
    options: FOREGRIPS,
    defaultId: null,
    optional: true,
  },
  {
    id: "barrel",
    offers: ["ak.akm"],
    label: "Barrel",
    section: CORE,
    options: barrels,
    defaultId: "ak-bbl-163",
    optional: false,
    hint: "The gas block, front sight, cleaning rod and handguard fit follow the barrel length.",
  },
  {
    id: "stockAdapter",
    offers: ["ak.akm"],
    label: "Stock adapter",
    section: CORE,
    options: adapters,
    defaultId: null,
    optional: true,
    hint: "Replaces the AK stock attachment so an AR-pattern stock can be fitted.",
  },
  {
    id: "dustCover",
    offers: ["ak.akm"],
    label: "Top cover",
    section: SIGHTS,
    options: dustCovers,
    defaultId: "ak-dc-std",
    optional: false,
    hint: "A railed cover gives a second place for an optic, over the receiver.",
  },
  {
    id: "opticMount",
    offers: ["ak.side-rail"],
    label: "Optic mount",
    section: SIGHTS,
    options: opticMounts,
    defaultId: null,
    optional: true,
    hint: "With no mount chosen, an optic goes on a side-rail mount, or on a railed top cover when one is fitted.",
  },
  {
    id: "safety",
    offers: ["ak.akm"],
    label: "Safety lever",
    section: CONTROLS,
    options: safeties,
    defaultId: "ak-sf-std",
    optional: false,
  },
  {
    id: "chargingKnob",
    offers: ["ak.akm"],
    label: "Charging handle",
    section: CONTROLS,
    options: knobs,
    defaultId: null,
    optional: true,
  },
  {
    id: "sling",
    label: "Sling",
    section: ACCS,
    options: slings,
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

const NEEDS_RAIL = new Set(["light", "foregrip"]);
const hasRail = (build: Build) =>
  !!pick(build, "handguard")?.tags?.includes("rail");
const barrelOf = (build: Build) => pick(build, "barrel") ?? barrels[2];
const lengthOf = (b: Product) => b.p?.lengthIn as number;
const isAr = (p: Product | undefined) => !!p?.tags?.includes("ar");

function blocked(
  build: Build,
  slotId: string,
  product: Product
): string | null {
  if (NEEDS_RAIL.has(slotId) && !hasRail(build)) {
    return "Needs the M-LOK handguard or a quad rail to mount on";
  }
  if (slotId === "handguard" && product.tags?.includes("long")) {
    const len = lengthOf(barrelOf(build));
    if (ak.hasCombo(len))
      return `Too long for the ${len}" barrel: it would cover the front sight`;
  }
  if (slotId === "barrel" && pick(build, "handguard")?.tags?.includes("long")) {
    if (ak.hasCombo(lengthOf(product)))
      return "Too short for the long M-LOK handguard";
  }
  if (slotId === "stock" && !isAr(product) && pick(build, "stockAdapter")) {
    return "Remove the stock adapter first: it takes AR-pattern stocks";
  }
  if (slotId === "opticMount") {
    const style = product.p?.style;
    if (style === "ultimak" && hasRail(build))
      return "The railed handguard already has its own upper; the UltiMAK replaces a plain one";
    if (style === "side" && pick(build, "dustCover")?.tags?.includes("rail"))
      return "The railed top cover is in the way of the side mount's bridge";
  }
  if (slotId === "dustCover" && product.tags?.includes("rail")) {
    if (pick(build, "opticMount")?.p?.style === "side")
      return "The side mount bridges the top cover; a railed cover is in its way";
  }
  return null;
}

function reconcile(build: Build): { build: Build; changes: string[] } {
  const changes: string[] = [];
  const picks = { ...build.picks };
  const next = { ...build, picks };
  if (!hasRail(next)) {
    for (const slotId of NEEDS_RAIL) {
      const p = pick(next, slotId);
      if (p) {
        picks[slotId] = null;
        changes.push(
          `${p.name} removed: it needs a railed handguard to mount on.`
        );
      }
    }
  }
  const hg = pick(next, "handguard");
  if (hg?.tags?.includes("long") && ak.hasCombo(lengthOf(barrelOf(next)))) {
    picks.handguard = "ak-hg-mlok";
    changes.push(
      `Handguard changed to the standard M-LOK set to clear the front sight of the ${lengthOf(barrelOf(next))}" barrel.`
    );
  }
  // AR-pattern stocks and stock adapters come as a pair
  const stock = pick(next, "stock");
  const adapter = pick(next, "stockAdapter");
  if (isAr(stock) && !adapter) {
    picks.stockAdapter = "kx-sa-hogue-mak2";
    changes.push(
      `Hogue MAK2 stock adapter added: the ${stock?.name} needs a buffer tube.`
    );
  } else if (adapter && !isAr(stock)) {
    picks.stock = "st-m4";
    changes.push(
      `Stock changed to the M4 waffle stock: the ${adapter.name} takes AR-pattern stocks.`
    );
  }
  const mount = pick(next, "opticMount");
  if (mount && blocked(next, "opticMount", mount)) {
    picks.opticMount = null;
    changes.push(
      `${mount.name} removed: ${blocked(next, "opticMount", mount)?.toLowerCase()}.`
    );
  }
  return { build: next, changes };
}

/* ------------------------------------------------------------------ */
/* assembly                                                            */
/* ------------------------------------------------------------------ */

const RECEIVER = "Receiver group";
const BCG = "Bolt carrier group";
const BARREL = "Barrel & gas system";
const FURN = "Handguards";
const FCG = "Fire control group";
const STOCK = "Stock & grip";
const ACC = "Accessories";

/** Where the lower handguard goes in the exploded view; its accessories fan out from here. */
const LOWER_EXPLODE: Vec3 = [0, -150, 0];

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

  const hg = pick(build, "handguard") ?? handguards[0];
  const stock = pick(build, "stock") ?? stocks[0];
  const grip = pick(build, "grip") ?? grips[0];
  const muzzle = pick(build, "muzzle") ?? muzzles[0];
  const mag = pick(build, "magazine");
  const trig = pick(build, "trigger") ?? triggers[0];
  const bbl = barrelOf(build);
  const cover = pick(build, "dustCover") ?? dustCovers[0];
  const mount = pick(build, "opticMount");
  const safety = pick(build, "safety") ?? safeties[0];
  const knob = pick(build, "chargingKnob");
  const slingP = pick(build, "sling");
  const adapter = pick(build, "stockAdapter");
  const hgStyle = hg.p?.style as ak.HandguardStyle;
  const hgMat = (hg.p?.mat as MatKey | undefined) ?? "furniture";
  const len = lengthOf(bbl);
  const heavy = !!bbl.p?.heavy;
  const combo = ak.hasCombo(len);
  const devX = ak.deviceX(len);
  const ultimak = mount?.p?.style === "ultimak";
  const upperStyle: ak.HandguardStyle = ultimak
    ? "ultimak"
    : hgStyle === "quad"
      ? "mlok"
      : hgStyle;
  const coverStyle = cover.p?.style as ak.CoverStyle;

  /* receiver group */
  add(
    "receiver",
    "Receiver",
    RECEIVER,
    "Stamped sheet-steel body riveted to the front and rear trunnions. Holds everything; legally it is the firearm.",
    memo("ak/receiver", ak.receiver),
    [0, 0, 0]
  );
  add(
    "top-cover",
    coverStyle === "std" ? "Top cover" : "Railed top cover",
    RECEIVER,
    coverStyle === "std"
      ? "Stamped dust cover over the action. The recoil spring's rear button locks it on; press it to lift the cover off."
      : "Dust cover with a Picatinny rail along the top, a second place to mount an optic over the receiver.",
    memo(coverStyle === "std" ? "ak/cover" : `ak/cover/${coverStyle}`, () =>
      ak.topCover(coverStyle)
    ),
    [0, 95, 0],
    fromSlot("dustCover", cover)
  );
  add(
    "mag-catch",
    "Magazine catch",
    RECEIVER,
    "Paddle just ahead of the trigger guard. Push it forward and rock the magazine out.",
    memo("ak/magcatch", ak.magCatch),
    [0, -40, 40]
  );
  if (mag) {
    const style = mag.p?.style as ak.MagStyle;
    const rounds = mag.p?.rounds as number;
    const mat = mag.p?.mat as MatKey;
    add(
      "magazine",
      style === "drum" ? "Drum magazine" : "Magazine",
      RECEIVER,
      "Rocked in front-first: the front lug hooks the trunnion, then the rear snaps under the catch.",
      memo(`ak/mag/${style}/${rounds}/${mat}`, () =>
        ak.magazine(style, rounds, mat)
      ),
      [-30, -95, 0],
      fromSlot("magazine", mag)
    );
  }

  /* bolt carrier group */
  add(
    "bolt-carrier",
    "Bolt carrier and gas piston",
    BCG,
    "Gas from the barrel drives the long-stroke piston and carrier back; the charging handle on the right is part of it.",
    memo("ak/carrier", ak.boltCarrier),
    [-250, 52, 0]
  );
  if (knob) {
    const style = knob.p?.style as ak.KnobStyle;
    add(
      "charging-knob",
      "Charging handle extension",
      BCG,
      knob.blurb,
      memo(`ak/knob/${style}`, () => ak.chargingKnob(style)),
      [-250, 52, 40],
      fromSlot("chargingKnob", knob)
    );
  }
  add(
    "bolt",
    "Bolt",
    BCG,
    "Rotating bolt with two locking lugs. The cam lug riding in the carrier turns it to lock and unlock.",
    memo("ak/bolt", ak.bolt),
    [-185, 52, 0]
  );
  add(
    "recoil-spring",
    "Recoil spring assembly",
    BCG,
    "Spring and guide that return the carrier forward. Its rear block also latches the top cover.",
    memo("ak/spring", ak.recoilSpring),
    [-182, 84, 0]
  );

  /* barrel & gas system */
  add(
    "barrel",
    "Barrel",
    BARREL,
    `${len} inch chrome-lined 7.62x39 barrel pressed and pinned into the front trunnion, threaded M14x1 left-hand at the muzzle.`,
    memo(
      len === 16.3 && !heavy ? "ak/barrel" : `ak/barrel/${len}/${heavy}`,
      () => ak.barrel(len, heavy)
    ),
    [24, -78, 0],
    fromSlot("barrel", bbl)
  );
  add(
    "rear-sight",
    "Rear sight block and leaf",
    BARREL,
    "Holds the tangent rear sight leaf and its range slider, the gas tube latch and the ferrule for the lower handguard.",
    memo("ak/rsb", ak.rearSightBlock),
    [16, -6, 0]
  );
  if (combo) {
    const x1 = ak.comboFront(len);
    add(
      "front-sight",
      "Gas block and front sight",
      BARREL,
      "Combined block on a short barrel: it turns the gas back into the piston's cylinder and carries the front sight post.",
      memo(`ak/combo/${x1.toFixed(1)}`, () => ak.comboBlock(x1)),
      [60, -6, 0]
    );
  } else {
    add(
      "gas-block",
      "Gas block",
      BARREL,
      "Pinned over the gas port. Turns the gas up and back into the piston's cylinder.",
      memo("ak/gasblock", ak.gasBlock),
      [44, -6, 0]
    );
    add(
      "front-sight",
      "Front sight block",
      BARREL,
      "The sight tower at the muzzle: a post between protective ears, the cleaning rod lug and the muzzle device detent.",
      memo(
        len === 16.3 && !heavy
          ? "ak/fsb"
          : `ak/fsb/${devX.toFixed(1)}/${heavy}`,
        () => ak.frontSightBlock(devX, heavy)
      ),
      [72, -6, 0]
    );
    add(
      "cleaning-rod",
      "Cleaning rod",
      BARREL,
      "Steel rod carried under the barrel through the gas block and front sight lugs.",
      memo(len === 16.3 ? "ak/rod" : `ak/rod/${devX.toFixed(1)}`, () =>
        ak.cleaningRod(devX - 5)
      ),
      [100, -40, 0]
    );
  }
  const mzStyle = muzzle.p?.style as ak.MuzzleStyle;
  add(
    "muzzle",
    "Muzzle device",
    BARREL,
    "Spins onto the left-hand threads and is held by the spring detent in the front sight block.",
    memo(`ak/mz/${mzStyle}`, () => ak.muzzleDevice(mzStyle)),
    [120, -78, 0],
    { ...fromSlot("muzzle", muzzle), at: [devX, 0, 0] }
  );

  /* handguards */
  const railedUpper = upperStyle === "mlok" || upperStyle === "mlok-long";
  add(
    "gas-tube",
    ultimak
      ? "Gas tube with UltiMAK rail"
      : railedUpper
        ? "Gas tube and railed upper handguard"
        : "Gas tube and upper handguard",
    FURN,
    ultimak
      ? "Replaces the gas tube and upper handguard with a tube carrying a short Picatinny rail ahead of the rear sight."
      : railedUpper
        ? "The gas tube the piston runs in, wrapped in an aluminium cover with a Picatinny rail on top."
        : "The gas tube the piston runs in, with the upper handguard fixed around it. A quarter turn of the latch frees it.",
    memo(
      hgMat === "furniture"
        ? `ak/gastube/${upperStyle}`
        : `ak/gastube/${upperStyle}/${hgMat}`,
      () => ak.gasTubeUpper(upperStyle, hgMat)
    ),
    [0, 62, 0],
    ultimak
      ? fromSlot("opticMount", mount as Product)
      : fromSlot("handguard", hg)
  );
  add(
    "lower-handguard",
    "Lower handguard",
    FURN,
    hgStyle === "mlok" || hgStyle === "mlok-long"
      ? "Aluminium lower with M-LOK slots at 3, 6 and 9 o'clock for lights, grips and sling mounts."
      : hgStyle === "quad"
        ? "Aluminium lower with Picatinny rails at 3, 6 and 9 o'clock."
        : "Where the support hand goes. Its rear sits in the ferrule, its front under the retainer.",
    memo(
      hgMat === "furniture"
        ? `ak/lower/${hgStyle}`
        : `ak/lower/${hgStyle}/${hgMat}`,
      () => ak.lowerHandguard(hgStyle, hgMat)
    ),
    LOWER_EXPLODE,
    fromSlot("handguard", hg)
  );
  add(
    "hg-retainer",
    "Handguard retainer",
    FURN,
    "Collar with a lever that clamps the front of the lower handguard. Swing the lever up to remove it.",
    memo("ak/retainer", ak.handguardRetainer),
    [0, -110, 0]
  );

  /* fire control group */
  const enhanced = !!trig.p?.enhanced;
  const flat = !!trig.p?.flat;
  const trigMat = trig.p?.mat as MatKey;
  add(
    "trigger",
    "Trigger",
    FCG,
    "Pivots on its pin; its front hook holds the hammer back until the trigger is pressed.",
    memo(
      flat ? `ak/trigger/flat/${trigMat}` : `ak/trigger/${enhanced}/${trigMat}`,
      () => ak.trigger(enhanced, trigMat, flat)
    ),
    [0, -26, 72],
    fromSlot("trigger", trig)
  );
  add(
    "hammer",
    "Hammer",
    FCG,
    "Spring-driven; swings up to strike the firing pin in the bolt when the trigger lets it go.",
    memo("ak/hammer", ak.hammer),
    [0, 22, 72]
  );
  add(
    "disconnector",
    "Disconnector",
    FCG,
    "Catches the hammer as the carrier cocks it, so the rifle fires one shot per press.",
    memo("ak/disco", ak.disconnector),
    [0, -2, 104]
  );
  add(
    "fcg-pins",
    "Trigger and hammer pins",
    FCG,
    "The two cross pins the trigger and hammer pivot on, held by the hammer spring.",
    memo("ak/pins", ak.firePins),
    [0, -10, -62]
  );
  const sfStyle = safety.p?.style as ak.SafetyStyle;
  add(
    "safety",
    "Safety lever",
    FCG,
    sfStyle === "std"
      ? "Long lever on the right. Up is safe: it blocks the trigger and closes the charging handle slot."
      : "Long lever on the right. Up is safe; the notch in its top edge holds the charging handle back to lock the bolt open.",
    memo(sfStyle === "std" ? "ak/safety" : `ak/safety/${sfStyle}`, () =>
      ak.safetyLever(sfStyle)
    ),
    [0, 0, 42],
    fromSlot("safety", safety)
  );

  /* stock & grip */
  const gripStyle = grip.p?.style as ak.GripStyle;
  const gripMat = grip.p?.mat as MatKey | undefined;
  add(
    "grip",
    "Pistol grip",
    STOCK,
    "Bolted up through the bottom of the receiver.",
    memo(
      gripMat ? `ak/grip/${gripStyle}/${gripMat}` : `ak/grip/${gripStyle}`,
      () => ak.pistolGrip(gripStyle, gripMat)
    ),
    [-28, -85, 0],
    fromSlot("grip", grip)
  );
  let stockRear = -478;
  if (adapter && isAr(stock)) {
    const aStyle = adapter.p?.style as ak.AdapterStyle;
    const x0 = ak.adapterRear(aStyle);
    add(
      "stock-adapter",
      "Stock adapter",
      STOCK,
      adapter.blurb,
      memo(`ak/adapter/${aStyle}`, () => ak.stockAdapter(aStyle)),
      [-60, 0, 0],
      fromSlot("stockAdapter", adapter)
    );
    add(
      "buffer-tube",
      "Buffer tube",
      STOCK,
      "AR-pattern receiver extension behind the adapter; the collapsible stock slides along it.",
      memo(`ak/tube/${aStyle}`, () => ak.bufferTube(x0)),
      [-90, -125, 0]
    );
    const arStyle = stock.p?.ar as ak.ArStockStyle;
    add(
      "stock",
      "Stock",
      STOCK,
      "AR-pattern collapsible stock on the buffer tube; the adapter lets it fold.",
      memo(`ak/arstock/${arStyle}/${aStyle}`, () => ak.arStock(arStyle, x0)),
      [-175, 0, 0],
      fromSlot("stock", stock)
    );
    stockRear = x0 - 6 - 210;
  } else {
    const stockStyle = stock.p?.style as ak.StockStyle;
    add(
      "stock",
      "Stock",
      STOCK,
      stock.tags?.includes("folding")
        ? "Folding stock on a hinge at the rear trunnion."
        : "Fixed buttstock, its tang screwed into the rear trunnion.",
      memo(`ak/stock/${stockStyle}`, () => ak.stock(stockStyle)),
      [-115, 0, 0],
      fromSlot("stock", stock)
    );
  }

  /* accessories ------------------------------------------------------ */
  const snap = (x: number) => Math.round(x / 10) * 10;
  /** Clamp a seat position so the mount footprint stays inside [x0, x1]. */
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

  const optic = pick(build, "optic");
  const coverRailed = coverStyle !== "std";
  // where the optic sits: forward on the UltiMAK, on a railed cover, or on a side mount
  let seat: { x: number; x0: number; x1: number; top: number };
  if (ultimak) {
    seat = { x: 142, x0: 78, x1: 206, top: ak.ULTIMAK_TOP };
  } else if (coverRailed && mount?.p?.style !== "side") {
    seat = {
      x: -120,
      x0: coverStyle === "tws" ? -230 : -222,
      x1: coverStyle === "tws" ? -8 : -14,
      top: ak.COVER_RAIL_TOP[coverStyle],
    };
  } else {
    seat = {
      x: ak.AK.MOUNT_X,
      x0: ak.AK.MOUNT_X0,
      x1: ak.AK.MOUNT_X1,
      top: ak.AK.MOUNT_TOP,
    };
    if (optic || mount) {
      add(
        "optic-mount",
        "Side-rail optic mount",
        ACC,
        "Clamps to the dovetail rail on the left of the receiver and bridges the top cover with a Picatinny rail.",
        memo("ak/mount", ak.opticMount),
        [0, 150, -40],
        mount ? fromSlot("opticMount", mount) : {}
      );
    }
  }
  if (optic) {
    const m = accessory(optic.p?.model as string);
    const s = seatOn("optic", snap(seat.x), m.span, seat.x0, seat.x1);
    add("optic", "Optic", ACC, optic.blurb, m.geo, [0, 215, -40], {
      ...fromSlot("optic", optic),
      at: [s.x, seat.top, 0],
      travel: s.travel,
      emitters: m.emitters,
    });
  }

  const quad = hgStyle === "quad";
  const lowerX1 = hgStyle === "mlok-long" ? ak.MLOK_LONG_X1 : ak.AK.MLOK_X1;
  /** Side and bottom accessories ride on Picatinny: sections in the M-LOK slots, or the quad rail itself. */
  const mountOnLower = (
    slot: string,
    product: Product,
    name: string,
    roll: number,
    seatX: number,
    explode: Vec3
  ) => {
    const m = accessory(product.p?.model as string);
    const x0 = quad ? ak.AK.HG_REAR + 14 : ak.AK.MLOK_X0 + 24;
    const x1 = quad ? ak.AK.HG_FRONT - 4 : lowerX1 - 4;
    const s = seatOn(slot, seatX, m.span, x0, x1);
    const rad = (roll * Math.PI) / 180;
    const place = (r: number): Vec3 => [
      s.x,
      r * Math.cos(rad),
      r * Math.sin(rad),
    ];
    if (!quad) {
      add(
        `${slot}-rail`,
        "M-LOK rail section",
        ACC,
        `Short Picatinny section bolted into the M-LOK slots so the ${name.toLowerCase()} has something to clamp to.`,
        memo("ak/mlokrail/5", () => ak.mlokRail(5)),
        [
          (LOWER_EXPLODE[0] + explode[0]) / 2,
          (LOWER_EXPLODE[1] + explode[1]) / 2,
          (LOWER_EXPLODE[2] + explode[2]) / 2,
        ],
        { at: place(ak.AK.MLOK_R), roll }
      );
    }
    add(slot, name, ACC, product.blurb, m.geo, explode, {
      ...fromSlot(slot, product),
      at: place(quad ? ak.QUAD_TOP : ak.AK.MLOK_R + ak.MLOK_RAIL_H),
      roll,
      travel: s.travel,
      emitters: m.emitters,
    });
  };

  if (hg.tags?.includes("rail")) {
    const light = pick(build, "light");
    if (light) {
      const end = quad ? ak.AK.HG_FRONT - 4 : lowerX1;
      mountOnLower(
        "light",
        light,
        "Weapon light",
        90,
        snap(end + (light.p?.seat as number) + 8),
        [140, -165, 90]
      );
    }
    const foregrip = pick(build, "foregrip");
    if (foregrip) {
      mountOnLower(
        "foregrip",
        foregrip,
        "Foregrip",
        180,
        snap(150),
        [0, -215, 0]
      );
    }
  }

  // sling: front swivel on the gas block's left, rear on the stock's left
  const front: [number, number] = [combo ? 262 : 270, -6];
  const rear: [number, number] =
    adapter && isAr(stock) ? [stockRear + 70, -30] : [-400, -40];
  if (slingP) {
    const style = slingP.p?.style as ak.SlingStyle;
    add(
      "sling",
      "Sling",
      ACC,
      slingP.blurb,
      memo(`ak/sling/${style}/${front[0]}/${rear[0].toFixed(0)}`, () =>
        ak.sling(style, front[0], front[1], rear[0], rear[1])
      ),
      [0, -330, -60],
      fromSlot("sling", slingP)
    );
  }

  /* notes ------------------------------------------------------------ */
  if (len < 16) {
    notes.push({
      level: "warn",
      text: `A ${len}" barrel with a stock is a short-barreled rifle under the National Firearms Act and needs an approved ATF registration before it is assembled.`,
    });
  }
  if (muzzle.tags?.includes("nfa")) {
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
  if (mag?.tags?.includes("545")) {
    notes.push({
      level: "warn",
      text: "The AK-74 pattern magazine is for 5.45x39 rifles. It does not fit or feed this 7.62x39 rifle; it is shown for comparison.",
    });
  }
  if (
    stock.tags?.includes("folding") ||
    isAr(stock) ||
    mzStyle === "flash" ||
    mzStyle === "booster"
  ) {
    notes.push({
      level: "info",
      text: "Some states restrict semi-automatic rifles that combine a detachable magazine with features such as a folding or collapsible stock or flash hider. Check local law for this configuration.",
    });
  }
  if (stock.tags?.includes("trunnion")) {
    notes.push({
      level: "info",
      text: `The ${stock.name} needs a receiver built with a folding-stock rear trunnion; it does not fit a fixed-stock receiver as is.`,
    });
  }

  /* slot markers: on the surface where each part mounts ---------------- */
  const railed = hg.tags?.includes("rail");
  const lightR = quad ? ak.QUAD_TOP + 2 : railed ? ak.AK.MLOK_R + 2 : 19;
  const anchors: Record<string, Vec3> = {
    handguard: [150, -4, 21],
    barrel: [combo ? Math.min(devX - 14, 300) : devX - 60, 0, 11],
    stock: adapter && isAr(stock) ? [stockRear + 60, -30, 22] : [-370, -40, 18],
    stockAdapter: [ak.AK.REAR - 4, -12, 17],
    grip: [-222, -85, 16],
    muzzle: [devX + 18, 0, 13],
    magazine: mag?.p?.style === "drum" ? [-20, -150, 34] : [-30, -150, 16],
    trigger: [-142, -58, 6],
    optic: optic ? [seat.x, seat.top + 14, 0] : [seat.x, seat.top + 2, 0],
    opticMount: [-107, -9, -21],
    dustCover: [-190, ak.AK.COVER_TOP + 2, 0],
    light: [180, 0, lightR],
    foregrip: [150, quad ? -29 : railed ? -25 : -24, 0],
    safety: [-175, 5, 19],
    chargingKnob: [-118, 8.5, knob ? 46 : 30],
    sling: [front[0], front[1] - 4, -16],
  };

  return { parts, notes, anchors };
}

export const AK: PlatformDef = {
  id: "ak",
  name: "AK-pattern rifle",
  short: "AKM",
  blurb:
    "Long-stroke piston 7.62x39 rifle on a stamped receiver: simple, rugged and endlessly upgraded.",
  slots,
  finishZones: [
    {
      id: "metal",
      label: "Metal finish",
      options: ["blued", "matteblue", "parkerized", "black"],
      defaultId: "matteblue",
    },
    {
      id: "furniture",
      label: "Furniture",
      options: [
        "walnut",
        "laminate",
        "birch",
        "darkwalnut",
        "black",
        "fde",
        "odg",
      ],
      defaultId: "laminate",
    },
  ],
  groups: [RECEIVER, BCG, BARREL, FURN, FCG, STOCK, ACC],
  base: {
    label: "Receiver and small parts",
    detail:
      "Stamped receiver with trunnions, gas system, rear sight, bolt carrier group and small parts",
    price: 460,
  },
  blocked,
  reconcile,
  assemble,
};
