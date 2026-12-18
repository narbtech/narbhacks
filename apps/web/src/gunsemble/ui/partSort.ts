import { create } from "zustand";

/** How lists of attachments and parts are ordered, everywhere on the site. */
export type PartSort = "default" | "price-asc" | "price-desc" | "name";

export const PART_SORTS: { value: PartSort; label: string }[] = [
  { value: "default", label: "Default order" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "name", label: "Name: A to Z" },
];

/** What a list entry is ordered by: the name it shows and the price it shows. */
export interface SortKey {
  name: string;
  brand?: string;
  /** Dollars. Leave out (or null) when the entry shows no price. */
  price?: number | null;
}

const collator = new Intl.Collator("en", {
  numeric: true,
  sensitivity: "base",
});

const priced = (n: number | null | undefined): n is number =>
  typeof n === "number" && Number.isFinite(n);

/**
 * A copy of `items` in the chosen order. "default" keeps the order given.
 * Entries with no price go last under either price order; equal prices fall
 * back to the name, and equal names to the order given, so the result is the
 * same every time.
 */
export function sortParts<T>(
  items: readonly T[],
  sort: PartSort,
  keyOf: (item: T) => SortKey
): T[] {
  if (sort === "default") return [...items];
  const keyed = items.map((item, i) => ({ item, i, k: keyOf(item) }));
  const byName = (a: (typeof keyed)[number], b: (typeof keyed)[number]) =>
    collator.compare(a.k.name, b.k.name) ||
    collator.compare(a.k.brand ?? "", b.k.brand ?? "") ||
    a.i - b.i;
  keyed.sort((a, b) => {
    if (sort === "name") return byName(a, b);
    const pa = a.k.price;
    const pb = b.k.price;
    if (priced(pa) !== priced(pb)) return priced(pa) ? -1 : 1;
    if (priced(pa) && priced(pb) && pa !== pb)
      return sort === "price-asc" ? pa - pb : pb - pa;
    return byName(a, b);
  });
  return keyed.map((x) => x.item);
}

const KEY = "gunsemble:sort";

function load(): PartSort {
  if (typeof window === "undefined") return "default";
  try {
    const saved = window.localStorage.getItem(KEY);
    return PART_SORTS.some((s) => s.value === saved)
      ? (saved as PartSort)
      : "default";
  } catch {
    return "default";
  }
}

interface PartSortState {
  sort: PartSort;
  setSort(sort: PartSort): void;
}

/** The one sort choice every attachment list follows; remembered on this device. */
export const usePartSort = create<PartSortState>((set) => ({
  sort: load(),
  setSort(sort) {
    try {
      window.localStorage.setItem(KEY, sort);
    } catch {
      // storage unavailable: the choice lasts for this visit
    }
    set({ sort });
  },
}));
