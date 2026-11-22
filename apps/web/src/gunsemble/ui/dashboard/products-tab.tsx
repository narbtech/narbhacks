"use client";

import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { PRODUCT_CATEGORIES } from "../../contracts";
import { useTenant } from "../../state/tenant";
import { money } from "../format";
import { Badge } from "../kit/badge";
import { Button } from "../kit/button";
import { Input, Select } from "../kit/input";
import { Switch } from "../kit/switch";
import type { MergedProduct } from "./products";
import { EmptyState, VisibilityTally } from "./shared";

export function ProductsTab({
  products,
  loading,
  platformCount,
  platformTotal,
  platforms,
}: {
  products: MergedProduct[];
  loading: boolean;
  platformCount: number;
  platformTotal: number;
  platforms: { id: string; short: string }[];
}) {
  const hiddenIds = useTenant((s) => s.tenant.hiddenProductIds);
  const setVisible = useTenant((s) => s.setProductVisible);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("all");
  const [plat, setPlat] = useState("all");
  const hidden = useMemo(() => new Set(hiddenIds), [hiddenIds]);

  const categories = useMemo(() => {
    const ids = new Set(products.map((p) => p.category ?? "none"));
    return [...ids].sort();
  }, [products]);

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return products.filter((p) => {
      if (cat !== "all" && (p.category ?? "none") !== cat) return false;
      if (plat !== "all" && !p.platforms.some((x) => x.id === plat))
        return false;
      if (!needle) return true;
      return `${p.brand} ${p.name} ${p.slotLabels.join(" ")}`
        .toLowerCase()
        .includes(needle);
    });
  }, [products, q, cat, plat]);

  const shownAll = products.filter((p) => !hidden.has(p.id)).length;
  const shownNow = rows.filter((p) => !hidden.has(p.id)).length;
  const bulk = (v: boolean) => {
    for (const p of rows) setVisible(p.id, v);
  };

  return (
    <div className="space-y-4 pt-4">
      <p className="text-sm text-fog-400">
        {loading
          ? "Loading platforms…"
          : `${platformCount} of ${platformTotal} platforms loaded.`}{" "}
        {platformCount < platformTotal && !loading
          ? "Platforms that are still being built are not listed yet. "
          : ""}
        A product carried by several platforms appears once, and one switch
        controls it everywhere.
      </p>
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_220px_180px]">
        <div className="relative">
          <Search
            size={16}
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-3 text-fog-500"
          />
          <Input
            aria-label="Search products by brand, name or slot"
            placeholder="Search brand, name or slot"
            className="pl-9"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <Select
          aria-label="Filter by category"
          value={cat}
          onChange={(e) => setCat(e.target.value)}
        >
          <option value="all">All categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c === "none"
                ? "Uncategorised"
                : PRODUCT_CATEGORIES[c as keyof typeof PRODUCT_CATEGORIES]}
            </option>
          ))}
        </Select>
        <Select
          aria-label="Filter by platform"
          value={plat}
          onChange={(e) => setPlat(e.target.value)}
        >
          <option value="all">All platforms</option>
          {platforms.map((p) => (
            <option key={p.id} value={p.id}>
              {p.short}
            </option>
          ))}
        </Select>
      </div>

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-3">
          <VisibilityTally
            shown={shownAll}
            hidden={products.length - shownAll}
            scope="all products"
          />
          {rows.length !== products.length ? (
            <VisibilityTally
              shown={shownNow}
              hidden={rows.length - shownNow}
              scope="current filter"
            />
          ) : null}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            onClick={() => bulk(true)}
            disabled={rows.length === 0}
          >
            Show all in filter ({rows.length})
          </Button>
          <Button
            size="sm"
            onClick={() => bulk(false)}
            disabled={rows.length === 0}
          >
            Hide all in filter ({rows.length})
          </Button>
        </div>
      </div>

      {loading ? (
        <EmptyState>Loading the accessory and parts catalog…</EmptyState>
      ) : rows.length === 0 ? (
        <EmptyState>No products match this search and filter.</EmptyState>
      ) : (
        <ul className="divide-y divide-ink-600 overflow-hidden rounded-lg border border-ink-600 bg-ink-850">
          {rows.map((p) => {
            const shown = !hidden.has(p.id);
            return (
              <li
                key={p.id}
                className={`grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 px-4 py-3 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,0.9fr)_minmax(0,0.9fr)_minmax(0,0.9fr)_auto] ${shown ? "" : "bg-ink-900/60"}`}
              >
                <div className="min-w-0">
                  <p
                    className={`font-display font-semibold ${shown ? "text-fog-50" : "text-fog-400 line-through decoration-fog-500/50"}`}
                  >
                    <span className="text-fog-400">{p.brand}</span> {p.name}
                  </p>
                  <p className="mt-0.5 text-xs text-fog-400">
                    {[...new Set([...p.slotLabels, p.categoryLabel])].join(
                      " · "
                    )}
                  </p>
                </div>
                <p className="text-xs text-fog-400 max-lg:col-span-2 max-lg:row-start-2">
                  <span className="gs-eyebrow lg:hidden">Platforms </span>
                  {p.platforms.map((x) => x.short).join(", ")}
                </p>
                <p className="gs-num font-display text-sm text-fog-100 max-lg:col-span-2">
                  {money(p.price.amount)}{" "}
                  <Badge
                    tone={p.price.kind === "msrp" ? "ok" : "neutral"}
                    className="ml-1 align-middle"
                  >
                    {p.price.kind === "msrp" ? "MSRP" : "Sample"}
                  </Badge>
                </p>
                <p className="max-lg:col-span-2">
                  {p.research ? (
                    <Badge tone="ok" title={p.research.sources[0]?.publisher}>
                      Research on file
                    </Badge>
                  ) : (
                    <Badge tone="warn">No research</Badge>
                  )}
                </p>
                <Switch
                  checked={shown}
                  onCheckedChange={(v) => setVisible(p.id, v)}
                  aria-label={`Show ${p.brand} ${p.name} to customers`}
                  className="max-lg:col-start-2 max-lg:row-start-1"
                />
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
