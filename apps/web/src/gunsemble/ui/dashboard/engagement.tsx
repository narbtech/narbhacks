"use client";
import { partTitle } from "../../catalog/title";

import { PRODUCT_CATEGORIES } from "../../contracts";
import { Badge } from "../kit/badge";
import type { MergedProduct } from "./products";
import { Disclosure } from "./shared";

// Fixed sample figures. Nothing here is measured.
const SAMPLE_PREVIEW_COUNTS = [412, 365, 331, 287, 244, 209, 176, 143];
const SAMPLE_CATEGORIES: [keyof typeof PRODUCT_CATEGORIES, number][] = [
  ["optic.reddot", 318],
  ["light.rifle", 247],
  ["muzzle.device", 196],
  ["stock", 171],
  ["grip.fore", 128],
];
const SAMPLE_STATS: [string, string, string][] = [
  ["Configurations started", "1,284", "last 30 days"],
  ["Share-link opens", "362", "last 30 days"],
  ["Builds saved", "517", "last 30 days"],
];

function hash(s: string) {
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
}

function BarList({
  rows,
}: {
  rows: { label: string; sub?: string; value: number }[];
}) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <ol className="space-y-2.5">
      {rows.map((r) => (
        <li key={r.label}>
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="min-w-0 truncate text-fog-100">
              {r.label}
              {r.sub ? <span className="text-fog-500"> · {r.sub}</span> : null}
            </span>
            <span className="gs-num shrink-0 font-display text-fog-300">
              {r.value}
            </span>
          </div>
          <div className="mt-1 h-2 rounded-sm bg-ink-700">
            <div
              className="h-full rounded-sm bg-accent/80"
              style={{ width: `${(r.value / max) * 100}%` }}
            />
          </div>
        </li>
      ))}
    </ol>
  );
}

export function EngagementPanel({
  products,
  open,
  onToggle,
}: {
  products: MergedProduct[];
  open: boolean;
  onToggle(): void;
}) {
  // a stable, arbitrary selection of real catalog products (not a ranking of anything real)
  const picked = [...products]
    .sort((a, b) => hash(a.id) - hash(b.id))
    .slice(0, SAMPLE_PREVIEW_COUNTS.length);

  return (
    <div className="rounded-lg border border-warn/40 bg-ink-850">
      <div className="flex flex-wrap items-center gap-3 border-b border-warn/40 bg-warn/10 px-4 py-3">
        <Badge tone="warn">Sample data</Badge>
        <p className="font-display text-sm font-semibold tracking-wide text-warn">
          Sample data, not real customer activity
        </p>
        <p className="text-xs text-fog-400">
          Shows how analytics would look once a store is live. Product names are
          real; every figure is invented for the demo.
        </p>
      </div>
      <div className="px-3 py-1 sm:px-4">
        <Disclosure
          open={open}
          onToggle={onToggle}
          label="Show the sample analytics"
        >
          <span className="font-display font-semibold text-fog-50">
            Show the sample analytics
          </span>{" "}
          <span className="text-xs text-fog-400">invented figures</span>
        </Disclosure>
      </div>
      {open ? (
        <div className="space-y-6 border-t border-ink-700 p-4 sm:p-5">
          <div className="grid gap-3 sm:grid-cols-3">
            {SAMPLE_STATS.map(([label, value, detail]) => (
              <div key={label} className="rounded-lg border border-ink-600 p-4">
                <p className="gs-eyebrow">{label}</p>
                <p className="gs-num mt-1.5 font-display text-3xl font-semibold text-fog-50">
                  {value}
                </p>
                <p className="mt-1 text-xs text-fog-500">{detail} · sample</p>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 [&>*]:min-w-0">
            <div>
              <h3 className="gs-eyebrow mb-3">
                Most previewed accessories (sample)
              </h3>
              {picked.length === 0 ? (
                <p className="text-sm text-fog-400">
                  Waiting for the catalog to load.
                </p>
              ) : (
                <BarList
                  rows={picked.map((p, i) => ({
                    label: partTitle(p),
                    value: SAMPLE_PREVIEW_COUNTS[i] ?? 100,
                  }))}
                />
              )}
            </div>
            <div>
              <h3 className="gs-eyebrow mb-3">
                Most compared categories (sample)
              </h3>
              <BarList
                rows={SAMPLE_CATEGORIES.map(([id, value]) => ({
                  label: PRODUCT_CATEGORIES[id],
                  value,
                }))}
              />
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
