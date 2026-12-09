/**
 * Iron sights for the co-witness view (ui/cowitness): what each set is, how
 * tall it sits, its colours and lamps, and what the cited sellers charged.
 * Checked 2026-12-01. Every set lists the pages its facts come from; a fact a
 * page did not state is left out.
 */
import type { LawSource } from "./state-laws";

/** How tall a sight sits. */
export type IronHeight = "supp" | "std" | "fold" | "fixed";

/**
 * One colour version of a set. ring: painted (or photoluminescent, pl) ring
 * round the front lamp; lamp: tritium colour; fiber: fiber-optic colour.
 * The r- keys are the same for the rear sight.
 */
export interface IronColour {
  id: string;
  label: string;
  ring?: string;
  /** the ring glows after being in light (photoluminescent) */
  pl?: boolean;
  lamp?: string;
  fiber?: string;
  rring?: string;
  rlamp?: string;
  rfiber?: string;
}

export interface IronSight {
  id: string;
  plat: "pistol" | "rifle";
  /** maker */
  b: string;
  /** name */
  n: string;
  /** has tritium lamps */
  trit: boolean;
  h: IronHeight;
  /** height label, when the maker words it differently */
  hl?: string;
  /**
   * Front insert: ring = lamp inside a painted ring, fiber, trifiber =
   * tritium and fiber with a ring, lamp = bare lamp, white = painted white
   * dot, stripe = vertical lamp in an outline, post = plain post.
   */
  f: "ring" | "trifiber" | "fiber" | "lamp" | "white" | "stripe" | "post";
  /**
   * Rear: lamps = two lamps (rring paints rings round them), u = white U
   * outline, black = blacked out, fiber2 = two fiber dots, aperture = rifle
   * peep.
   */
  r: "lamps" | "u" | "black" | "fiber2" | "aperture";
  /** a U-shaped rear notch */
  notch?: "u";
  /** sold as a front sight only */
  frontOnly?: boolean;
  cols: IronColour[];
  /** rear colours, when chosen apart from the front */
  rcols?: IronColour[];
  price: string;
  sold: string;
  /** keys into IRON_SOURCES */
  src: string[];
}

export const IRON_SOURCES: Record<string, LawSource> = {
  trijSupp: {
    t: "B&H: Trijicon Glock Suppressor Night Sight Set, green lamps, white front / black rear ($119.99); also white/white and green front / yellow rear versions",
    u: "https://www.bhphotovideo.com/c/product/985783-REG/trijicon_gl201_c_600658_glock_suppressor_night_sight.html",
  },
  trijHdxrPsa: {
    t: "Palmetto State Armory: Trijicon HD XR night sight set, green lamps, photoluminescent yellow front outline, black rear outlines ($150.99 regular)",
    u: "https://palmettostatearmory.com/trijicon-hd-xr-night-sight-set-front-rear-green-yellow-green-black.html",
  },
  trijHdxrOr: {
    t: "B&H: Trijicon Glock HD XR Night Sights Set (Orange Front Ring)",
    u: "https://www.bhphotovideo.com/c/product/1325854-REG/trijicon_gl604_c_600841_glock_hd_xr_night.html",
  },
  trijHdxrYe: {
    t: "B&H: Trijicon Glock HD XR Night Sights Set (Yellow Front Ring)",
    u: "https://www.bhphotovideo.com/c/product/1325853-REG/trijicon_gl604_c_600840_glock_hd_xr_night.html",
  },
  trijHdxrFront: {
    t: "B&H: Trijicon HD XR Front Sight for Glock, sold alone (orange outline)",
    u: "https://www.bhphotovideo.com/c/product/1366420-REG/trijicon_gl601_c_600838_hd_xr_front_sight.html",
  },
  trijBt: {
    t: "Primary Arms: Trijicon Bright & Tough night sights for standard Glock, white outlines, green lamps ($112.99)",
    u: "https://www.primaryarms.com/trijicon-bright-tough-night-sight-set-for-glock-pistols-green-gl01",
  },
  trijFiber: {
    t: "Blackstone Shooting: Trijicon Fiber Sights, red fiber front with red and green fibers included, black blank rear (MSRP $116, $101.99 sale)",
    u: "https://blackstoneshooting.com/trijicon-601023-fiber-sights-red-fiber-optic-front-black-blank-rear-glock-17-17l-19-22",
  },
  nfPd: {
    t: "Night Fision: Perfect Dot tritium night sights for Glock (front ring colours, square or U notch, front-only option; $48 to $119 regular)",
    u: "https://www.nightfision.com/product/night-fision-perfect-dot-tritium-night-sights-for-glock",
  },
  nfPdPsa: {
    t: "Palmetto State Armory: Night Fision Perfect Dot front sight, green lamp with orange outline (front only)",
    u: "https://palmettostatearmory.com/night-fision-perfect-dot-front-night-sight-for-glock-17-and-41-pistols-green-with-orange-outline-glk-000-001-ogxx.html",
  },
  nfOr: {
    t: "Night Fision: Optics Ready Stealth series for Glock, optic co-witness heights ($49 to $119 regular)",
    u: "https://www.nightfision.com/product/night-fision-optics-ready-stealth-series-for-glock",
  },
  xsR3d: {
    t: "Brownells: XS R3D 2.0 suppressor height night sights for Glock 17/19/22, green or orange, blacked-out serrated rear ($138.37)",
    u: "https://www.brownells.com/gun-parts/handgun-parts/handgun-sights-parts/r3d-2.0-suppressor-height-night-sights-for-glock-171922/",
  },
  xsR3dBs: {
    t: "Blackstone Shooting: XS R3D 2.0 suppressor height, green front outline, green tritium front and rear",
    u: "https://blackstoneshooting.com/xs-sights-r3d-2-0-suppressor-height-night-sight-green-front-outline-green-front-rear-tritium-647533003872",
  },
  tfxPsa: {
    t: "Palmetto State Armory: TRUGLO TFX Pro Glock High Set, green tritium and fiber front with orange outline, green U-notch rear ($143.99 regular, $128.99 sale)",
    u: "https://palmettostatearmory.com/truglo-tfx-pro-glock-high-set-orange-tg13gl2pc.html",
  },
  glockPolyF: {
    t: "Midwest Gun Works: Glock front sight, 4.1 mm polymer, white dot ($6)",
    u: "https://www.midwestgunworks.com/page/mgwi/prod/SP06956",
  },
  glockPolyR: {
    t: "Midwest Gun Works: Glock fixed rear sight, 6.5 mm polymer, square notch with white U ($6)",
    u: "https://www.midwestgunworks.com/page/mgwi/prod/182",
  },
  glockSights: {
    t: "Glock: factory sight options and heights (standard, GMS, Suppressor/RDS)",
    u: "https://eu.glock.com/en/Products/GLOCK-Options/glock-sights",
  },
  mbus2F: {
    t: "Magpul: MBUS front sight (MAG247), polymer, black or FDE ($39.95)",
    u: "https://magpul.com/mbus-sight-front.html",
  },
  tfxCab: {
    t: "Cabela's: TRUGLO TFX Pro tritium fiber-optic sights, Glock High, green/orange, U-notch rear ($149.99)",
    u: "https://www.cabelas.com/shop/en/truglo-tfx-pro-tritium-fiber-optic-handgun-sights-4480335",
  },
  glockGnsF: {
    t: "Midwest Gun Works: Glock front night sight, 4.1 mm GNS, steel, green tritium ($43)",
    u: "https://www.midwestgunworks.com/page/mgwi/prod/NF17G24",
  },
  glockGnsR: {
    t: "Midwest Gun Works: Glock rear night sight, 6.5 mm GNS, steel, two green tritium inlays with black outline ($53)",
    u: "https://www.midwestgunworks.com/page/mgwi/prod/NR17G24",
  },
  mbusPro: {
    t: "Primary Arms: Magpul MBUS Pro flip-up sight set, steel ($169.49 sale; $199.40 also shown)",
    u: "https://www.primaryarms.com/magpul-mbus-pro-flip-up-sight-set-black",
  },
  mbusProF: {
    t: "Magpul: MBUS Pro front sight, steel, 0.06 in and 0.04 in posts ($104.95; rear $124.95)",
    u: "https://magpul.com/mbus-pro-sight-front.html",
  },
  mbus2: {
    t: "Primary Arms: Magpul MBUS Gen 2 flip-up sight set, polymer, A2-style front post, dual-aperture rear",
    u: "https://www.primaryarms.com/magpul-mbus-gen-2-flip-up-front-and-rear-sight-set-kit-mp-polysight",
  },
  trijAr: {
    t: "Cheaper Than Dirt: Trijicon AR-15/M16 tritium front night sight, green ($55.58)",
    u: "https://www.cheaperthandirt.com/trijicon-ar-15m16-tritium-front-night-sight-green-cp25f/fc-719307201071.html",
  },
  xsAr: {
    t: "Tractor Supply: XS AR-15 A2 tritium front sight, green tritium with white outline ($79.99)",
    u: "https://www.tractorsupply.com/tsc/product/xs-sights-ar-15-a2-tritium-front-sight-for-ar-15-black-mil-spec-green-with-white-outline",
  },
};

// h: supp = suppressor / optic co-witness height, std = standard height,
// fold = flip-up rifle sight, fixed = fixed rifle front post.
export const IRON_SIGHTS: IronSight[] = [
  {
    id: "trij-supp",
    plat: "pistol",
    b: "Trijicon",
    n: "Bright & Tough Suppressor night sights",
    trit: true,
    h: "supp",
    f: "ring",
    r: "lamps",
    cols: [
      {
        id: "wb",
        label: "White front, black rear",
        ring: "white",
        lamp: "green",
        rlamp: "green",
      },
      {
        id: "ww",
        label: "White front, white rear",
        ring: "white",
        lamp: "green",
        rring: "white",
        rlamp: "green",
      },
      {
        id: "gy",
        label: "Green front lamp, yellow rear lamps",
        ring: "black",
        lamp: "green",
        rlamp: "yellow",
      },
    ],
    price: "$119.99 a set (B&H)",
    sold: "Sold as a front and rear set.",
    src: ["trijSupp"],
  },
  {
    id: "xs-r3d2-supp",
    plat: "pistol",
    b: "XS Sights",
    n: "R3D 2.0 suppressor height night sights",
    trit: true,
    h: "supp",
    f: "ring",
    r: "lamps",
    cols: [
      {
        id: "g",
        label: "Green outline",
        ring: "green",
        pl: true,
        lamp: "green",
        rlamp: "green",
      },
      {
        id: "o",
        label: "Orange outline",
        ring: "orange",
        pl: true,
        lamp: "green",
        rlamp: "green",
      },
    ],
    price: "$138.37 a set (Brownells)",
    sold: "Sold as a front and rear set with a blacked-out, serrated rear.",
    src: ["xsR3d", "xsR3dBs"],
  },
  {
    id: "tfx-pro-high",
    plat: "pistol",
    b: "TRUGLO",
    n: "TFX Pro High Set tritium and fiber sights",
    trit: true,
    h: "std",
    hl: "High set (TRUGLO does not list it as suppressor height)",
    f: "trifiber",
    r: "fiber2",
    notch: "u",
    cols: [
      {
        id: "go",
        label: "Green with orange ring",
        ring: "orange",
        fiber: "green",
        lamp: "green",
        rfiber: "green",
        rlamp: "green",
      },
    ],
    price:
      "$143.99 regular, $128.99 sale (Palmetto State Armory); $149.99 (Cabela's)",
    sold: "Sold as a front and rear set; tritium and fiber in the front and in both rear dots, U-notch rear.",
    src: ["tfxPsa", "tfxCab"],
  },
  {
    id: "nf-or",
    plat: "pistol",
    b: "Night Fision",
    n: "Optics Ready Stealth night sights",
    trit: true,
    h: "supp",
    f: "ring",
    r: "black",
    cols: [
      { id: "o", label: "Orange ring", ring: "orange", lamp: "green" },
      { id: "y", label: "Yellow ring", ring: "yellow", lamp: "green" },
    ],
    price: "$49 to $119 regular, by configuration (Night Fision)",
    sold: "Made in several blade heights to co-witness with pistol optics.",
    src: ["nfOr"],
  },
  {
    id: "trij-hdxr",
    plat: "pistol",
    b: "Trijicon",
    n: "HD XR night sights",
    trit: true,
    h: "std",
    f: "ring",
    r: "lamps",
    cols: [
      {
        id: "o",
        label: "Orange front ring",
        ring: "orange",
        pl: true,
        lamp: "green",
        rlamp: "green",
      },
      {
        id: "y",
        label: "Yellow front ring",
        ring: "yellow",
        pl: true,
        lamp: "green",
        rlamp: "green",
      },
    ],
    price: "$150.99 a set, regular price (Palmetto State Armory)",
    sold: "Sold as a set; Trijicon also sells the HD XR front sight on its own.",
    src: ["trijHdxrOr", "trijHdxrYe", "trijHdxrPsa", "trijHdxrFront"],
  },
  {
    id: "trij-bt",
    plat: "pistol",
    b: "Trijicon",
    n: "Bright & Tough night sights",
    trit: true,
    h: "std",
    f: "ring",
    r: "lamps",
    cols: [
      {
        id: "w",
        label: "White outlines (3-dot)",
        ring: "white",
        lamp: "green",
        rring: "white",
        rlamp: "green",
      },
    ],
    price: "$112.99 a set (Primary Arms)",
    sold: "Sold as a front and rear set.",
    src: ["trijBt"],
  },
  {
    id: "nf-pd",
    plat: "pistol",
    b: "Night Fision",
    n: "Perfect Dot night sights",
    trit: true,
    h: "std",
    f: "ring",
    r: "lamps",
    cols: [
      { id: "w", label: "White ring", ring: "white", lamp: "green" },
      { id: "o", label: "Orange ring", ring: "orange", lamp: "green" },
      { id: "y", label: "Yellow ring", ring: "yellow", lamp: "green" },
      { id: "r", label: "Red ring", ring: "red", lamp: "green" },
      { id: "b", label: "Blue ring", ring: "blue", lamp: "green" },
      {
        id: "og",
        label: "Orange glow ring",
        ring: "orange",
        pl: true,
        lamp: "green",
      },
      {
        id: "yg",
        label: "Yellow glow ring",
        ring: "yellow",
        pl: true,
        lamp: "green",
      },
    ],
    rcols: [
      { id: "w", label: "White rear rings", rring: "white", rlamp: "green" },
      { id: "b", label: "Black rear rings", rlamp: "green" },
      { id: "x", label: "Blank rear (no dots)" },
    ],
    price:
      "$48 to $119 regular, by configuration (Night Fision); front only $48.99 regular (Palmetto State Armory)",
    sold: "Sold as a set with a square or U-notch rear, or as a front sight only.",
    src: ["nfPd", "nfPdPsa"],
  },
  {
    id: "glock-poly",
    plat: "pistol",
    b: "Glock",
    n: "Factory polymer sights",
    trit: false,
    h: "std",
    f: "white",
    r: "u",
    cols: [{ id: "w", label: "White dot, white U" }],
    price: "Front $6, rear $6 (Midwest Gun Works)",
    sold: "The sights most Glocks ship with. Glock sells the front and rear separately and also makes taller Suppressor/RDS sights.",
    src: ["glockPolyF", "glockPolyR", "glockSights"],
  },
  {
    id: "glock-gns",
    plat: "pistol",
    b: "Glock",
    n: "Steel night sights (GNS)",
    trit: true,
    h: "std",
    f: "lamp",
    r: "lamps",
    cols: [{ id: "g", label: "Green lamps", lamp: "green", rlamp: "green" }],
    price: "Front $43, rear $53 (Midwest Gun Works)",
    sold: "Glock sells the front and the rear separately.",
    src: ["glockGnsF", "glockGnsR"],
  },
  {
    id: "trij-fiber",
    plat: "pistol",
    b: "Trijicon",
    n: "Fiber Sights",
    trit: false,
    h: "std",
    f: "fiber",
    r: "black",
    cols: [
      { id: "r", label: "Red fiber", fiber: "red" },
      { id: "g", label: "Green fiber", fiber: "green" },
    ],
    price: "MSRP $116 a set ($101.99 sale, Blackstone Shooting)",
    sold: "Sold as a set; red and green fibers come in the box.",
    src: ["trijFiber"],
  },
  {
    id: "mbus-pro",
    plat: "rifle",
    b: "Magpul",
    n: "MBUS Pro flip-up sights (steel)",
    trit: false,
    h: "fold",
    f: "post",
    r: "aperture",
    cols: [{ id: "k", label: "Black post" }],
    price:
      "$169.49 a set on sale, $199.40 also shown (Primary Arms); front $104.95, rear $124.95 (Magpul)",
    sold: "Sold as a set or front and rear separately.",
    src: ["mbusPro", "mbusProF"],
  },
  {
    id: "mbus2",
    plat: "rifle",
    b: "Magpul",
    n: "MBUS Gen 2 flip-up sights (polymer)",
    trit: false,
    h: "fold",
    f: "post",
    r: "aperture",
    cols: [{ id: "k", label: "Black post" }],
    price: "Front $39.95 (Magpul); rear sold separately",
    sold: "Sold as a set or front and rear separately, in black or FDE.",
    src: ["mbus2", "mbus2F"],
  },
  {
    id: "trij-ar",
    plat: "rifle",
    b: "Trijicon",
    n: "AR-15/M16 tritium front post",
    trit: true,
    h: "fixed",
    f: "lamp",
    r: "aperture",
    frontOnly: true,
    cols: [{ id: "g", label: "Green lamp", lamp: "green" }],
    price: "$55.58, front post only (Cheaper Than Dirt)",
    sold: "A front post only; the rear drawn with it is a generic aperture.",
    src: ["trijAr"],
  },
  {
    id: "xs-ar",
    plat: "rifle",
    b: "XS Sights",
    n: "AR-15 A2 tritium front sight",
    trit: true,
    h: "fixed",
    f: "stripe",
    r: "aperture",
    frontOnly: true,
    cols: [
      {
        id: "gw",
        label: "Green lamp, white outline",
        ring: "white",
        lamp: "green",
      },
    ],
    price: "$79.99, front sight only (Tractor Supply)",
    sold: "A front sight only; the rear drawn with it is a generic aperture.",
    src: ["xsAr"],
  },
];

export const IRON_HEIGHT_LABELS: Record<IronHeight, string> = {
  supp: "Suppressor / optic co-witness height",
  std: "Standard height",
  fold: "Flip-up backup sights",
  fixed: "Fixed front post",
};

/** The build's own pistol sights (catalog product id) mapped to a set above, where they match. */
export const IRON_FROM_BUILD: Record<string, string> = {
  "pf-si-polymer": "glock-poly",
  "ps-hd": "trij-hdxr",
  "px-si-trijicon-bt-glock": "trij-bt",
  "px-si-trijicon-bt-supp-glock": "trij-supp",
  "px-si-xs-r3d2-glock": "xs-r3d2-supp",
  "px-si-nightfision-perfectdot-glock": "nf-pd",
  "pf-si-fiber-red": "trij-fiber",
  "pf-si-fiber-green": "trij-fiber",
};
