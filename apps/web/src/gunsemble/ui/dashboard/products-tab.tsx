"use client";

import { memo, useCallback, useDeferredValue, useMemo, useState } from "react";
import { partTitle } from "../../catalog/title";
import { useTenant } from "../../state/tenant";
import { money, noPrice } from "../format";
import { Badge } from "../kit/badge";
import { Switch } from "../kit/switch";
import { sortParts, usePartSort } from "../partSort";
import { SortControl } from "../SortControl";
import type { MergedProduct, PlatformGroup } from "./products";
import {
  BackButton,
  BulkActions,
  type BulkChoice,
  Disclosure,
  EmptyState,
  FilterField,
  HIT_AREA,
  ManageRow,
  useEscape,
  VisibleFigure,
} from "./shared";

const matches = (p: MergedProduct, needle: string) =>
  `${partTitle(p)} ${p.slotLabels.join(" ")} ${p.categoryLabel}`
    .toLowerCase()
    .includes(needle);

export function ProductsTab({
  products,
  groups,
  loading,
  platformCount,
  platformTotal,
}: {
  products: MergedProduct[];
  groups: PlatformGroup[];
  loading: boolean;
  platformCount: number;
  platformTotal: number;
}) {
  const hiddenIds = useTenant((s) => s.tenant.hiddenProductIds);
  const setVisible = useTenant((s) => s.setProductVisible);
  const hidden = useMemo(() => new Set(hiddenIds), [hiddenIds]);
  const [q, setQ] = useState("");
  const dq = useDeferredValue(q);
  const [screen, setScreen] = useState<"summary" | "manage">("summary");
  const [bulkOpen, setBulkOpen] = useState(false);
  const needle = dq.trim().toLowerCase();
  const sort = usePartSort((s) => s.sort);
  const listOpen = screen === "manage";
  const goBack = useCallback(() => {
    setScreen("summary");
    setQ("");
  }, []);
  useEscape(
    bulkOpen || listOpen,
    useCallback(() => {
      if (bulkOpen) setBulkOpen(false);
      else goBack();
    }, [bulkOpen, goBack])
  );

  const setMany = useCallback(
    (ids: readonly string[], v: boolean) => {
      for (const id of ids) setVisible(id, v);
    },
    [setVisible]
  );

  const view = useMemo(() => {
    const out = groups
      .map((g) => ({
        ...g,
        slots: g.slots
          .map((s) => ({
            ...s,
            products: sortParts(
              needle
                ? s.products.filter((p) => matches(p, needle))
                : s.products,
              sort,
              // the row reads maker first, then the product
              (p) => ({
                name: partTitle(p),
                price: p.price.amount,
              })
            ),
          }))
          .filter((s) => s.products.length > 0),
      }))
      .filter((g) => g.slots.length > 0);
    const n = new Set<string>();
    for (const g of out)
      for (const s of g.slots) for (const p of s.products) n.add(p.id);
    return { groups: out, matching: n.size };
  }, [groups, needle, sort]);

  const shownAll = products.filter((p) => !hidden.has(p.id)).length;
  const hiddenNow = products.filter((p) => hidden.has(p.id));
  const shownNow = products.filter((p) => !hidden.has(p.id));
  const autoOpen = needle !== "" && view.matching <= 40;

  const choices: BulkChoice[] = [
    {
      id: "hide-unresearched",
      label: "Hide products with no source",
      count: shownNow.filter((p) => !p.research).length,
      question: `Hide ${shownNow.filter((p) => !p.research).length} products that have no source on file?`,
      confirm: "Hide them",
      run: () =>
        setMany(
          shownNow.filter((p) => !p.research).map((p) => p.id),
          false
        ),
    },
    {
      id: "show-all",
      label: "Show all",
      count: hiddenNow.length,
      question: `Show all ${hiddenNow.length} hidden products?`,
      confirm: `Show ${hiddenNow.length}`,
      run: () =>
        setMany(
          hiddenNow.map((p) => p.id),
          true
        ),
    },
  ];

  return (
    <div className="space-y-4 pt-4">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <VisibleFigure
          shown={shownAll}
          total={products.length}
          noun="products"
        />
        <p className="max-w-md text-sm text-fog-400">
          {loading
            ? "Loading platforms…"
            : `${platformCount} of ${platformTotal} platforms loaded${platformCount < platformTotal ? "; platforms still being built are not listed yet" : ""}.`}{" "}
          A product offered on several platforms is one product: its switch
          works everywhere.
        </p>
      </div>

      <FilterField
        label="Filter products by brand, name, slot or category"
        placeholder="Find a product, for example Aimpoint or muzzle"
        value={q}
        onChange={(v) => {
          setQ(v);
          if (v.trim()) setScreen("manage");
        }}
      />

      {listOpen ? null : (
        <div className="rounded-lg border border-ink-600 bg-ink-850">
          <div className="px-3 py-1 sm:px-4">
            <Disclosure
              open={bulkOpen}
              onToggle={() => setBulkOpen(!bulkOpen)}
              label="Bulk actions"
            >
              <span className="font-display font-semibold text-fog-50">
                Bulk actions
              </span>{" "}
              <span className="text-xs text-fog-400">
                Hide or show many products at once
              </span>
            </Disclosure>
          </div>
          {bulkOpen ? (
            <div className="border-t border-ink-700 p-3 sm:px-4">
              <BulkActions choices={choices} />
            </div>
          ) : null}
        </div>
      )}

      {listOpen ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <BackButton onClick={goBack}>Back to summary</BackButton>
          <SortControl />
        </div>
      ) : (
        <ManageRow
          title="Manage products by platform and slot"
          hint={`${view.groups.length} platforms, ${view.matching} products`}
          onClick={() => setScreen("manage")}
        />
      )}
      <div>
        {listOpen ? (
          <div>
            {loading ? (
              <EmptyState>Loading the accessory and parts catalog…</EmptyState>
            ) : view.groups.length === 0 ? (
              <EmptyState>No products match this filter.</EmptyState>
            ) : (
              <ul className="divide-y divide-ink-600 overflow-hidden rounded-lg border border-ink-600 bg-ink-900/30">
                {view.groups.map((g) => (
                  <PlatformRow
                    key={g.id}
                    group={g}
                    hidden={hidden}
                    autoOpen={autoOpen}
                    setMany={setMany}
                  />
                ))}
              </ul>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}

type Many = (ids: readonly string[], v: boolean) => void;

const PlatformRow = memo(function PlatformRow({
  group,
  hidden,
  autoOpen,
  setMany,
}: {
  group: PlatformGroup;
  hidden: ReadonlySet<string>;
  autoOpen: boolean;
  setMany: Many;
}) {
  const [override, setOverride] = useState<boolean | null>(null);
  const open = override ?? autoOpen;
  const ids = [
    ...new Set(group.slots.flatMap((s) => s.products.map((p) => p.id))),
  ];
  const shown = ids.filter((id) => !hidden.has(id)).length;
  return (
    <li>
      <div className="flex items-center gap-3 px-3 py-1.5 sm:px-4">
        <Disclosure
          open={open}
          onToggle={() => setOverride(!open)}
          label={`${open ? "Collapse" : "Expand"} ${group.name}`}
          className="flex-1"
        >
          <span className="block font-display font-semibold text-fog-50">
            {group.name}
          </span>
          <span className="gs-num block text-xs text-fog-400">
            {group.slots.length} slots · {ids.length} products · {shown} shown
          </span>
        </Disclosure>
        <Switch
          className={`relative ${HIT_AREA}`}
          checked={shown === ids.length}
          onCheckedChange={(v) => setMany(ids, v)}
          aria-label={`${shown === ids.length ? "Hide" : "Show"} all ${group.name} products`}
        />
      </div>
      {open ? (
        <ul className="divide-y divide-ink-700 border-t border-ink-700 bg-ink-900/40">
          {group.slots.map((s) => (
            <SlotRow
              key={s.key}
              slot={s}
              platform={group.name}
              hidden={hidden}
              autoOpen={autoOpen && s.products.length <= 10}
              setMany={setMany}
            />
          ))}
        </ul>
      ) : null}
    </li>
  );
});

function SlotRow({
  slot,
  platform,
  hidden,
  autoOpen,
  setMany,
}: {
  slot: PlatformGroup["slots"][number];
  platform: string;
  hidden: ReadonlySet<string>;
  autoOpen: boolean;
  setMany: Many;
}) {
  const [override, setOverride] = useState<boolean | null>(null);
  const open = override ?? autoOpen;
  const ids = slot.products.map((p) => p.id);
  const shown = ids.filter((id) => !hidden.has(id)).length;
  return (
    <li>
      <div className="flex items-center gap-3 py-1 pl-6 pr-3 sm:pl-9 sm:pr-4">
        <Disclosure
          open={open}
          onToggle={() => setOverride(!open)}
          label={`${open ? "Collapse" : "Expand"} ${platform} ${slot.label}`}
          className="flex-1"
        >
          <span className="block font-display font-semibold text-fog-100">
            {slot.label}
          </span>
          <span className="gs-num block text-xs text-fog-400">
            {ids.length} options · {shown} shown
          </span>
        </Disclosure>
        <Switch
          className={`relative ${HIT_AREA}`}
          checked={shown === ids.length}
          onCheckedChange={(v) => setMany(ids, v)}
          aria-label={`${shown === ids.length ? "Hide" : "Show"} all ${platform} ${slot.label} options`}
        />
      </div>
      {open ? (
        <ul className="divide-y divide-ink-700 border-t border-ink-700">
          {slot.products.map((p) => (
            <ProductRow
              key={p.id}
              p={p}
              shown={!hidden.has(p.id)}
              setMany={setMany}
            />
          ))}
        </ul>
      ) : null}
    </li>
  );
}

function ProductRow({
  p,
  shown,
  setMany,
}: {
  p: MergedProduct;
  shown: boolean;
  setMany: Many;
}) {
  return (
    <li
      className={`flex items-center gap-3 py-2 pl-10 pr-3 sm:pl-14 sm:pr-4 ${shown ? "" : "bg-ink-900/60"}`}
    >
      <div className="min-w-0 flex-1">
        <p
          className={`font-display font-semibold ${shown ? "text-fog-50" : "text-fog-400 line-through decoration-fog-500/50"}`}
        >
          {partTitle(p) === p.name ? (
            p.name
          ) : (
            <>
              <span className="text-fog-400">{p.brand}</span> {p.name}
            </>
          )}
        </p>
        <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-fog-400">
          <span className="gs-num">
            {noPrice(p.price)
              ? "No price on file"
              : `${money(p.price.amount)} ${p.price.kind === "msrp" ? "MSRP" : "sample price"}`}
          </span>
          {p.research ? (
            <Badge tone="ok" title={p.research.sources[0]?.publisher}>
              Source on file
            </Badge>
          ) : (
            <Badge tone="warn">No source</Badge>
          )}
          {p.platforms.length > 1 ? (
            <span>On {p.platforms.length} platforms</span>
          ) : null}
        </div>
      </div>
      <Switch
        className={`relative ${HIT_AREA}`}
        checked={shown}
        onCheckedChange={(v) => setMany([p.id], v)}
        aria-label={`Show ${partTitle(p)} to customers`}
      />
    </li>
  );
}
