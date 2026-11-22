"use client";

import { useEffect, useMemo, useState } from "react";
import * as Search from "../../catalog/search";
import {
  type SearchHit,
  type SearchKind,
  searchCatalog,
  searchParts,
} from "../../catalog/search";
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

/**
 * Results for the search box, grouped by kind. Catalog hits are computed on
 * every keystroke; parts load the 3D platforms, so they follow a short pause.
 */
export function useSearchResults(query: string) {
  const hidden = useHiddenIds();
  const q = query.trim();
  const local = useMemo(() => {
    if (!q) return [] as ResultGroup[];
    const opts = {
      hiddenFirearms: [...hidden.firearms],
      hiddenProducts: [...hidden.products],
      limit: 400,
    };
    return GROUPS.filter((g) => g.kind !== "part").map((g) => {
      const all = searchCatalog(q, { ...opts, kinds: [g.kind] }).filter(
        (h) => !(h.kind === "supply" && hidden.products.has(h.id))
      );
      return {
        kind: g.kind,
        label: g.label,
        hits: all.slice(0, g.show),
        total: all.length,
      };
    });
  }, [q, hidden]);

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
          hits: parts.hits.slice(0, g.show),
          total: parts.hits.length,
        });
      continue;
    }
    const found = local.find((x) => x.kind === g.kind);
    if (found?.hits.length) groups.push(found);
  }
  return { groups, partsPending: !!q && !partsReady };
}

/** Suggested searches for an empty box, when the catalog offers them. */
export function popularSearches(): string[] {
  const fn = (Search as unknown as { popularSearches?: () => unknown })
    .popularSearches;
  if (typeof fn !== "function") return [];
  try {
    const out = fn();
    if (!Array.isArray(out)) return [];
    return out
      .map((x: unknown) => {
        if (typeof x === "string") return x;
        if (x && typeof x === "object") {
          const o = x as { query?: unknown; label?: unknown; text?: unknown };
          for (const v of [o.query, o.label, o.text])
            if (typeof v === "string") return v;
        }
        return "";
      })
      .filter(Boolean)
      .slice(0, 10);
  } catch {
    return [];
  }
}
