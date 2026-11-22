/**
 * The simple view's category bar: every platform's slots filed into at most
 * eight groups named in customer language. A slot that matches nothing lands
 * in the accessories group, so no slot can go missing.
 */
import type { ProductCategoryId } from "../../contracts";
import type { PlatformDef, SlotDef } from "../../types";

export type GroupId =
  | "firearm"
  | "optics"
  | "barrel"
  | "stock"
  | "accessories"
  | "magazine"
  | "internals"
  | "finish";

export const GROUPS: { id: GroupId; label: string; short: string }[] = [
  { id: "firearm", label: "Firearm", short: "Firearm" },
  { id: "optics", label: "Optics and sights", short: "Optics" },
  { id: "barrel", label: "Barrel and muzzle", short: "Barrel" },
  { id: "stock", label: "Stock and grip", short: "Stock" },
  {
    id: "accessories",
    label: "Handguard and accessories",
    short: "Accessories",
  },
  { id: "magazine", label: "Magazine", short: "Magazine" },
  { id: "internals", label: "Action and internals", short: "Internals" },
  { id: "finish", label: "Finish", short: "Finish" },
];

export const FALLBACK: GroupId = "accessories";

const BY_CATEGORY: Partial<Record<ProductCategoryId, GroupId>> = {
  "optic.reddot": "optics",
  "optic.holographic": "optics",
  "optic.prism": "optics",
  "optic.lpvo": "optics",
  "optic.scope": "optics",
  "optic.pistol": "optics",
  "optic.magnifier": "optics",
  "optic.mount": "optics",
  "sight.iron": "optics",
  barrel: "barrel",
  "muzzle.device": "barrel",
  "muzzle.suppressor": "barrel",
  stock: "stock",
  "grip.rear": "stock",
  handguard: "accessories",
  "grip.fore": "accessories",
  "light.rifle": "accessories",
  "light.pistol": "accessories",
  laser: "accessories",
  bipod: "accessories",
  sling: "accessories",
  "shell.carrier": "accessories",
  other: "accessories",
  magazine: "magazine",
  "magazine.accessory": "magazine",
  trigger: "internals",
  "action.part": "internals",
  spring: "internals",
};

/** Words in a slot's id or label, checked in order; the first hit wins. */
const BY_WORD: [RegExp, GroupId][] = [
  [/optic|sight|scope|magnifier|reticle|red ?dot/i, "optics"],
  [/barrel|muzzle|suppress|compensat|choke|brake/i, "barrel"],
  [/stock|butt|grip(?!.*fore)|recoil ?pad|cheek/i, "stock"],
  [/mag(azine)?|magwell|tube/i, "magazine"],
  [
    /trigger|bolt|slide|charging|hammer|spring|action|safety|lever|cylinder|frame|receiver/i,
    "internals",
  ],
  [
    /handguard|forend|fore-?end|foregrip|light|laser|bipod|sling|rail|carrier/i,
    "accessories",
  ],
];

/** Which group a slot belongs to. */
export function groupOfSlot(slot: SlotDef): GroupId {
  if (
    /foregrip|fore grip|handguard|forend|fore-end/i.test(
      `${slot.id} ${slot.label}`
    )
  )
    return "accessories";
  for (const [re, g] of BY_WORD)
    if (re.test(`${slot.id} ${slot.label}`)) return g;
  const cat = slot.category ?? slot.options.find((o) => o.category)?.category;
  if (cat && BY_CATEGORY[cat]) return BY_CATEGORY[cat] as GroupId;
  return FALLBACK;
}

/** The groups this platform has something in, in bar order. */
export function groupsFor(def: PlatformDef | null) {
  const out: { id: GroupId; label: string; short: string; slots: SlotDef[] }[] =
    [];
  for (const g of GROUPS) {
    if (g.id === "firearm") {
      out.push({ ...g, slots: [] });
      continue;
    }
    if (!def) continue;
    if (g.id === "finish") {
      if (def.finishZones.length) out.push({ ...g, slots: [] });
      continue;
    }
    const slots = def.slots.filter((s) => groupOfSlot(s) === g.id);
    if (slots.length) out.push({ ...g, slots });
  }
  return out;
}

export const groupLabel = (id: GroupId) =>
  GROUPS.find((g) => g.id === id)?.label ?? "Parts";
