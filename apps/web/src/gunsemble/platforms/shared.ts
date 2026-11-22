/**
 * Accessories that fit more than one platform. Defining each once keeps its
 * product id stable everywhere, so the catalog research attached to that id
 * (sources, documented interfaces, listings) applies on every platform.
 *
 * `p.model` names the 3D model in geometry/accessories.ts. `requires` lists the
 * mounting interface we believe the product uses; it is an unsourced claim
 * until research backs it, so on its own it never yields a CONFIRMED fit.
 */
import type { Product } from "../types";

/** Fill in the catalog category and mounting interface a whole list shares. */
export function tag(
  list: Product[],
  shared: Pick<Product, "category" | "requires" | "regulatory">
): Product[] {
  return list.map((p) => ({ ...shared, ...p }));
}

export const RIFLE_OPTICS: Product[] = tag(
  [
    {
      id: "op-510c",
      brand: "Holosun",
      name: "HS510C",
      price: 310,
      blurb:
        "Open reflex sight with a huge window, solar backup and a 2 MOA dot / 65 MOA ring.",
      specs: [
        ["Type", "Open reflex"],
        ["Reticle", "2 MOA dot + 65 MOA ring"],
        ["Battery", "CR2032, 50,000 h"],
      ],
      tags: ["dot"],
      p: { model: "holosun-510c", seat: -65 },
    },
    {
      id: "op-403b",
      brand: "Holosun",
      name: "HS403B micro dot",
      price: 180,
      blurb: "Budget micro red dot that punches above its price.",
      specs: [
        ["Type", "Tube red dot"],
        ["Reticle", "2 MOA dot"],
        ["Battery", "CR2032, 50,000 h"],
      ],
      tags: ["dot"],
      p: { model: "holosun-403b", seat: -65 },
    },
    {
      id: "op-exps3",
      category: "optic.holographic",
      brand: "EOTech",
      name: "EXPS3-0",
      price: 770,
      blurb:
        "Holographic sight with a 68 MOA ring and 1 MOA dot; night-vision compatible.",
      specs: [
        ["Type", "Holographic"],
        ["Reticle", "1 MOA dot + 68 MOA ring"],
        ["Battery", "CR123, 1,000 h"],
      ],
      tags: ["dot"],
      p: { model: "eotech-exps3", seat: -70 },
    },
    {
      id: "op-t2",
      brand: "Aimpoint",
      name: "Micro T-2",
      price: 880,
      blurb: "The benchmark micro red dot. Leave it on for five years.",
      specs: [
        ["Type", "Tube red dot"],
        ["Reticle", "2 MOA dot"],
        ["Battery", "CR2032, 50,000 h"],
      ],
      tags: ["dot"],
      p: { model: "aimpoint-t2", seat: -65 },
    },
    {
      id: "op-mro",
      brand: "Trijicon",
      name: "MRO",
      price: 480,
      blurb:
        "Large objective for a wide field of view; top-mounted brightness dial works with either hand.",
      specs: [
        ["Type", "Tube red dot"],
        ["Reticle", "2 MOA dot"],
        ["Battery", "CR2032, 5 years"],
      ],
      tags: ["dot"],
      p: { model: "trijicon-mro", seat: -65 },
    },
    {
      id: "op-acog",
      category: "optic.prism",
      brand: "Trijicon",
      name: "ACOG TA31 4x32",
      price: 1300,
      blurb:
        "Fixed 4x combat optic lit by fibre optic and tritium. No battery, ever.",
      specs: [
        ["Type", "Prism scope"],
        ["Magnification", "4x"],
        ["Illumination", "Fibre optic + tritium"],
      ],
      tags: ["magnified"],
      p: { model: "trijicon-acog", seat: -105 },
    },
    {
      id: "op-razor",
      category: "optic.lpvo",
      brand: "Vortex",
      name: "Razor HD Gen II-E 1-6x24",
      price: 1400,
      blurb:
        "Low-power variable: true 1x for close work, 6x to reach out. Shown in a cantilever mount.",
      specs: [
        ["Type", "LPVO"],
        ["Magnification", "1-6x"],
        ["Tube", "30 mm"],
        ["Focal plane", "Second"],
      ],
      tags: ["magnified"],
      p: { model: "vortex-razor-lpvo", seat: -78 },
    },
  ],
  { category: "optic.reddot", requires: ["picatinny"] }
);

export const MAGNIFIERS: Product[] = tag(
  [
    {
      id: "mg-hm3x",
      brand: "Holosun",
      name: "HM3X magnifier",
      price: 190,
      blurb: "3x magnifier on a flip-to-side mount. Sits behind a red dot.",
      specs: [["Magnification", "3x"]],
      p: { model: "holosun-hm3x", seat: -135 },
    },
    {
      id: "mg-g33",
      brand: "EOTech",
      name: "G33 magnifier",
      price: 590,
      blurb: "Compact 3x magnifier with a quick-detach switch-to-side mount.",
      specs: [["Magnification", "3x"]],
      p: { model: "eotech-g33", seat: -135 },
    },
  ],
  { category: "optic.magnifier", requires: ["picatinny"] }
);

export const IRON_SIGHTS: Product[] = tag(
  [
    {
      id: "si-mbus",
      brand: "Magpul",
      name: "MBUS flip-up sight set",
      price: 95,
      blurb: "Spring-loaded polymer backup sights, front and rear.",
      tags: ["flip"],
      p: { model: "mbus" },
    },
    {
      id: "si-mbuspro",
      brand: "Magpul",
      name: "MBUS Pro steel flip-up set",
      price: 190,
      blurb: "All-steel folding sights that sit very low when stowed.",
      tags: ["flip"],
      p: { model: "mbuspro" },
    },
    {
      id: "si-fixed",
      brand: "Daniel Defense",
      name: "AR-15 Iron Sight Set (Rock & Lock)",
      price: 160,
      blurb: "Always-up iron sights with no moving parts to fail.",
      p: { model: "fixed" },
    },
  ],
  { category: "sight.iron", requires: ["picatinny"] }
);

export const RIFLE_LIGHTS: Product[] = tag(
  [
    {
      id: "li-m600",
      brand: "SureFire",
      name: "M600DF Scout Light",
      price: 330,
      blurb:
        "1,500-lumen weapon light, the one everyone else is measured against.",
      specs: [
        ["Output", "1,500 lm"],
        ["Battery", "18650 / 2x CR123"],
      ],
      p: { model: "surefire-m600", seat: -62 },
    },
    {
      id: "li-protac",
      brand: "Streamlight",
      name: "ProTac Rail Mount HL-X",
      price: 135,
      blurb:
        "1,000 lumens with a remote switch included, at a third of the price.",
      specs: [
        ["Output", "1,000 lm"],
        ["Battery", "2x CR123"],
      ],
      p: { model: "streamlight-protac", seat: -66 },
    },
  ],
  { category: "light.rifle", requires: ["picatinny"] }
);

export const LASERS: Product[] = tag(
  [
    {
      id: "la-dbal",
      brand: "Steiner",
      name: "DBAL-A3",
      price: 1650,
      blurb:
        "Visible green laser plus eye-safe IR laser and illuminator for night vision.",
      specs: [
        ["Visible laser", "Green, class 3R"],
        ["IR", "Class 1 pointer + illuminator"],
      ],
      p: { model: "steiner-dbal", seat: -78 },
    },
    {
      id: "la-ls117",
      brand: "Holosun",
      name: "LS117G green laser",
      price: 230,
      blurb: "Compact visible green laser that clamps to any rail.",
      specs: [["Laser", "Green, class 3R"]],
      p: { model: "holosun-ls117", seat: -70 },
    },
  ],
  { category: "laser", requires: ["picatinny"] }
);

export const FOREGRIPS: Product[] = tag(
  [
    {
      id: "fg-afg",
      brand: "Magpul",
      name: "AFG-2 angled fore grip",
      price: 35,
      blurb:
        "Angled grip that puts the support hand high and in line with the bore.",
      p: { model: "magpul-afg" },
    },
    {
      id: "fg-vert",
      brand: "BCM",
      name: "Vertical Grip Mod 3",
      price: 20,
      blurb: "Short vertical grip, used as much as a hand stop as a handle.",
      p: { model: "vertical-grip" },
    },
    {
      id: "fg-stop",
      brand: "Magpul",
      name: "Hand stop kit",
      price: 20,
      blurb: "Low-profile index point for a consistent support-hand position.",
      p: { model: "hand-stop" },
    },
  ],
  { category: "grip.fore", requires: ["picatinny", "mlok"] }
);

export const BIPODS: Product[] = tag(
  [
    {
      id: "bp-magpul",
      brand: "Magpul",
      name: "Bipod",
      price: 110,
      blurb: "Polymer bipod with pan, tilt and seven leg positions.",
      p: { model: "magpul-bipod" },
    },
    {
      id: "bp-harris",
      brand: "Harris",
      name: 'S-BRM 6-9" bipod',
      price: 120,
      blurb: "Spring-loaded steel bipod with notched legs and swivel.",
      p: { model: "harris-bipod" },
    },
  ],
  { category: "bipod", requires: ["picatinny", "mlok"] }
);

export const PISTOL_OPTICS: Product[] = tag(
  [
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
      requires: ["footprint.k"],
      brand: "Holosun",
      name: "EPS Carry",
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
      requires: ["footprint.acro"],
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
  ],
  { category: "optic.pistol", requires: ["footprint.rmr"] }
);

export const PISTOL_LIGHTS: Product[] = tag(
  [
    {
      id: "pl-tlr7",
      brand: "Streamlight",
      name: "TLR-7A",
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
  ],
  { category: "light.pistol", requires: ["picatinny", "rail.glock"] }
);
