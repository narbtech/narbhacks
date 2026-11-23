"use client";

import { ExternalLink } from "lucide-react";
import { catalogItems } from "../../catalog";
import { PRODUCT_CATEGORIES } from "../../contracts";
import { money } from "../format";
import { Badge } from "../kit/badge";
import { SOURCE_LINK } from "./shared";

/** Items without a 3D model. Read-only: customers find them through the build sheet. */
export function SuppliesTab() {
  return (
    <div className="space-y-4 pt-4">
      <p className="text-sm text-fog-400">
        {catalogItems.length} items with no 3D model, such as ammunition and
        small parts. They cannot be hidden here yet.
      </p>
      <ul className="divide-y divide-ink-600 overflow-hidden rounded-lg border border-ink-600 bg-ink-850">
        {catalogItems.map((i) => (
          <li
            key={i.id}
            className="grid gap-x-4 gap-y-1 px-4 py-3 md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,0.7fr)_minmax(0,1fr)] md:items-center"
          >
            <p className="font-display font-semibold text-fog-50">
              <span className="text-fog-400">{i.brand}</span> {i.name}
            </p>
            <p className="text-sm text-fog-300">
              {PRODUCT_CATEGORIES[i.category]}
              {i.caliber ? ` · ${i.caliber}` : ""}
            </p>
            <p className="gs-num font-display text-sm">
              {i.msrpUsd ? (
                <>
                  {money(i.msrpUsd)}{" "}
                  <Badge tone="ok" className="ml-1 align-middle">
                    MSRP
                  </Badge>
                </>
              ) : (
                <span className="text-fog-500">No price on file</span>
              )}
            </p>
            <div className="min-w-0 text-sm">
              {i.sources.slice(0, 2).map((s) => (
                <a
                  key={s.url}
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${SOURCE_LINK} mr-3`}
                >
                  <span className="truncate">{s.publisher}</span>
                  <ExternalLink
                    size={12}
                    aria-hidden="true"
                    className="shrink-0"
                  />
                </a>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
