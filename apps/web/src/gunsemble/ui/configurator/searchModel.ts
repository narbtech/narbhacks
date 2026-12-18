"use client";

import { useEffect, useMemo, useState } from "react";
import { priceOf } from "../../catalog";
import {
  popularSearches as catalogPopular,
  type SearchHit,
  type SearchKind,
  searchCatalog,
  searchParts,
  suggest,
} from "../../catalog/search";
import { useFound } from "../../state/found";
import { type PartSort, sortParts, usePartSort } from "../partSort";
import { useHiddenIds } from "./shared";

export interface ResultGroup {
  kind: SearchKind;
  label: string;
  hits: SearchHit[];
  /** How many matched in all, of which `hits` is the top. */
  total: number;
}

const GROUPS: { kind: SearchKind; label: string; show: number }[] = [
  { kind: "firearm", label: "Firearms", show: 6 },
  { kind: "family", label: "Model lines", show: 4 },
  { kind: "maker", label: "Makers", show: 4 },
  { kind: "part", label: "Parts and accessories", show: 5 },
  { kind: "supply", label: "Supplies", show: 3 },
];

/** A hit scored below this matched only through a description, not by name. */
const NAME_MATCH = 90;

const keyOfHit = (h: SearchHit) => ({
  name: h.title,
  brand: h.brand,
  price: h.product ? priceOf(h.product).amount : (h.item?.msrpUsd ?? null),
});

/**
 * Parts or supplies in the chosen order. The matches by name are ordered;
 * looser matches follow in relevance order, so a price order does not bury
 * the thing that was typed under whatever is cheapest.
 */
export function orderHits(hits: SearchHit[], sort: PartSort): SearchHit[] {
  if (sort === "default") return hits;
  const strong = hits.filter((h) => h.score >= NAME_MATCH);
  if (!strong.length) return sortParts(hits, sort, keyOfHit);
  return [
    ...sortParts(strong, sort, keyOfHit),
    ...hits.filter((h) => h.score < NAME_MATCH),
  ];
}

/**
 * Results for the search box, grouped by kind. Catalog hits are computed on
 * every keystroke; parts load the 3D platforms, so they follow a short pause.
 */
export function useSearchResults(query: string) {
  const hidden = useHiddenIds();
  // firearms the agent finds join the catalog at run time
  const found = useFound((s) => s.firearms.length);
  const q = query.trim();
  const sort = usePartSort((s) => s.sort);
  // biome-ignore lint/correctness/useExhaustiveDependencies: found tracks catalog growth
  const local = useMemo(() => {
    if (!q) return [] as ResultGroup[];
    const opts = {
      hiddenFirearms: [...hidden.firearms],
      hiddenProducts: [...hidden.products],
      limit: 400,
    };
    return GROUPS.filter((g) => g.kind !== "part").map((g) => {
      const matched = searchCatalog(q, { ...opts, kinds: [g.kind] }).filter(
        (h) => !(h.kind === "supply" && hidden.products.has(h.id))
      );
      const all = g.kind === "supply" ? orderHits(matched, sort) : matched;
      return {
        kind: g.kind,
        label: g.label,
        hits: all.slice(0, g.show),
        total: all.length,
      };
    });
  }, [q, hidden, found, sort]);

  const [parts, setParts] = useState<{ q: string; hits: SearchHit[] } | null>(
    null
  );
  useEffect(() => {
    if (!q) return;
    let live = true;
    const t = window.setTimeout(() => {
      searchParts(q, { hiddenProducts: [...hidden.products], limit: 60 }).then(
        (hits) => {
          if (live) setParts({ q, hits });
        },
        () => {
          if (live) setParts({ q, hits: [] });
        }
      );
    }, 250);
    return () => {
      live = false;
      window.clearTimeout(t);
    };
  }, [q, hidden]);

  const partsReady = parts?.q === q;
  const groups: ResultGroup[] = [];
  for (const g of GROUPS) {
    if (g.kind === "part") {
      if (partsReady && parts.hits.length)
        groups.push({
          kind: "part",
          label: g.label,
          hits: orderHits(parts.hits, sort).slice(0, g.show),
          total: parts.hits.length,
        });
      continue;
    }
    const found = local.find((x) => x.kind === g.kind);
    if (found?.hits.length) groups.push(found);
  }
  return { groups, partsPending: !!q && !partsReady };
}

/** Suggested searches for an empty box. */
export function popularSearches(): string[] {
  try {
    return catalogPopular();
  } catch {
    return [];
  }
}

/** As-you-type completions (the catalog search skips very short prefixes). */
export function completions(query: string): string[] {
  try {
    return suggest(query, 5);
  } catch {
    return [];
  }
}
