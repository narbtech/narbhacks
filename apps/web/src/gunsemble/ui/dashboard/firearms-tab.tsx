"use client";

import { ExternalLink } from "lucide-react";
import { memo, useCallback, useDeferredValue, useMemo, useState } from "react";
import { firearms } from "../../catalog";
import { familyOf, searchCatalog, typeLabel } from "../../catalog/search";
import { FIREARM_TAXONOMY, type Firearm } from "../../contracts";
import { useTenant } from "../../state/tenant";
import { Badge } from "../kit/badge";
import { Button } from "../kit/button";
import { Select } from "../kit/input";
import { Switch } from "../kit/switch";
import {
  BackButton,
  BulkActions,
  type BulkChoice,
  Disclosure,
  EmptyState,
  FilterField,
  HIT_AREA,
  ManageRow,
  SOURCE_LINK,
  useEscape,
  VisibleFigure,
} from "./shared";

interface FamilyGroup {
  key: string;
  family: string;
  rows: Firearm[];
}
interface MakerGroup {
  brand: string;
  families: FamilyGroup[];
  count: number;
  researched: number;
}

const byModel = (a: Firearm, b: Firearm) =>
  Number(b.status === "researched") - Number(a.status === "researched") ||
  a.model.localeCompare(b.model);

function groupByMaker(rows: readonly Firearm[]): MakerGroup[] {
  const makers = new Map<string, Map<string, Firearm[]>>();
  for (const f of rows) {
    const fam = makers.get(f.brand) ?? new Map<string, Firearm[]>();
    const key = familyOf(f);
    const list = fam.get(key) ?? [];
    list.push(f);
    fam.set(key, list);
    makers.set(f.brand, fam);
  }
  return [...makers.entries()]
    .map(([brand, fam]) => {
      const families = [...fam.entries()]
        .map(([family, list]) => ({
          key: `${brand}|${family}`,
          family,
          rows: list.sort(byModel),
        }))
        .sort((a, b) => a.family.localeCompare(b.family));
      return {
        brand,
        families,
        count: families.reduce((n, f) => n + f.rows.length, 0),
        researched: families.reduce(
          (n, f) => n + f.rows.filter((r) => r.status === "researched").length,
          0
        ),
      };
    })
    .sort((a, b) => a.brand.localeCompare(b.brand));
}

const countShown = (rows: readonly Firearm[], hidden: ReadonlySet<string>) =>
  rows.reduce((n, f) => (hidden.has(f.id) ? n : n + 1), 0);

export function FirearmsTab() {
  const hiddenIds = useTenant((s) => s.tenant.hiddenFirearmIds);
  const setVisible = useTenant((s) => s.setFirearmVisible);
  const hidden = useMemo(() => new Set(hiddenIds), [hiddenIds]);
  const [q, setQ] = useState("");
  const dq = useDeferredValue(q);
  const [cls, setCls] = useState("all");
  const [type, setType] = useState("all");
  const [status, setStatus] = useState<"all" | "researched" | "listed">("all");
  const total = firearms.length;

  const setMany = useCallback(
    (ids: readonly string[], visible: boolean) => {
      for (const id of ids) setVisible(id, visible);
    },
    [setVisible]
  );

  const typeCounts = useMemo(() => {
    const m = new Map<string, number>();
    for (const f of firearms) m.set(f.type, (m.get(f.type) ?? 0) + 1);
    return m;
  }, []);
  const classTypes = useMemo(() => {
    const c = FIREARM_TAXONOMY.find((x) => x.id === cls);
    return c ? c.types.filter((t) => typeCounts.has(t.id)) : [];
  }, [cls, typeCounts]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: `total` re-runs this when the lookup agent adds a record
  const rows = useMemo(() => {
    const needle = dq.trim();
    let list: readonly Firearm[] = firearms;
    if (needle) {
      const out: Firearm[] = [];
      for (const h of searchCatalog(needle, {
        kinds: ["firearm"],
        limit: 5000,
      }))
        if (h.firearm) out.push(h.firearm);
      list = out;
    }
    const classSet = new Set(
      FIREARM_TAXONOMY.find((x) => x.id === cls)?.types.map((t) => t.id)
    );
    return list.filter(
      (f) =>
        (cls === "all" || classSet.has(f.type)) &&
        (type === "all" || f.type === type) &&
        (status === "all" || f.status === status)
    );
    // `total` re-runs this when the lookup agent adds a record
  }, [dq, cls, type, status, total]);

  const groups = useMemo(() => groupByMaker(rows), [rows]);
  const filtered = rows.length !== total;
  const autoOpen = filtered && groups.length <= 3;

  const shownAll = countShown(firearms, hidden);
  const listedShown = firearms.filter(
    (f) => f.status === "listed" && !hidden.has(f.id)
  );
  const researchedHidden = firearms.filter(
    (f) => f.status === "researched" && hidden.has(f.id)
  );
  const hiddenNow = firearms.filter((f) => hidden.has(f.id));

  const choices: BulkChoice[] = [
    {
      id: "hide-listed",
      label: "Hide every listed model",
      count: listedShown.length,
      question: `Hide ${listedShown.length} listed models that are shown now? Researched models are not changed.`,
      confirm: `Hide ${listedShown.length}`,
      run: () =>
        setMany(
          listedShown.map((f) => f.id),
          false
        ),
    },
    {
      id: "only-researched",
      label: "Show only researched models",
      count: listedShown.length + researchedHidden.length,
      question: `Hide ${listedShown.length} listed models and show ${researchedHidden.length} researched models that are hidden?`,
      confirm: "Show only researched",
      run: () => {
        setMany(
          listedShown.map((f) => f.id),
          false
        );
        setMany(
          researchedHidden.map((f) => f.id),
          true
        );
      },
    },
    {
      id: "show-all",
      label: "Show all",
      count: hiddenNow.length,
      question: `Show all ${hiddenNow.length} hidden models?`,
      confirm: `Show ${hiddenNow.length}`,
      run: () =>
        setMany(
          hiddenNow.map((f) => f.id),
          true
        ),
    },
  ];

  const resetFilters = () => {
    setQ("");
    setCls("all");
    setType("all");
    setStatus("all");
  };

  const [view, setView] = useState<"summary" | "manage">("summary");
  const [bulkOpen, setBulkOpen] = useState(false);
  const [maxMakers, setMaxMakers] = useState(30);
  const listOpen = view === "manage";
  const goBack = useCallback(() => {
    setView("summary");
    setQ("");
    setCls("all");
    setType("all");
    setStatus("all");
  }, []);
  // Escape goes back one level: first the bulk panel, then the manage view
  useEscape(
    bulkOpen || listOpen,
    useCallback(() => {
      if (bulkOpen) setBulkOpen(false);
      else goBack();
    }, [bulkOpen, goBack])
  );

  return (
    <div className="space-y-4 pt-4">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <VisibleFigure shown={shownAll} total={total} noun="firearms" />
        <p className="max-w-md text-sm text-fog-400">
          <span className="font-semibold text-fog-200">Listed</span> models are
          on file by maker, model and type only; nothing has been read about
          them yet, so they carry no caliber, price or sources.
        </p>
      </div>

      <FilterField
        label="Filter firearms by maker, model, caliber or type"
        placeholder="Find a maker or model, for example Glock 19"
        value={q}
        onChange={(v) => {
          setQ(v);
          if (v.trim()) setView("manage");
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
                Hide or show many models at once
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
        <BackButton onClick={goBack}>Back to summary</BackButton>
      ) : (
        <ManageRow
          title="Manage makers and models"
          hint={`${groups.length} makers, ${rows.length} models`}
          onClick={() => setView("manage")}
        />
      )}
      <div>
        {listOpen ? (
          <div className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-3">
              <Select
                aria-label="Filter by class"
                value={cls}
                onChange={(e) => {
                  setCls(e.target.value);
                  setType("all");
                }}
              >
                <option value="all">All classes</option>
                {FIREARM_TAXONOMY.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </Select>
              <Select
                aria-label="Filter by type"
                value={type}
                disabled={cls === "all"}
                onChange={(e) => setType(e.target.value)}
              >
                <option value="all">
                  {cls === "all" ? "Pick a class for types" : "All types"}
                </option>
                {classTypes.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label} ({typeCounts.get(t.id)})
                  </option>
                ))}
              </Select>
              <Select
                aria-label="Filter by research status"
                value={status}
                onChange={(e) => setStatus(e.target.value as typeof status)}
              >
                <option value="all">Researched and listed</option>
                <option value="researched">Researched only</option>
                <option value="listed">Listed only</option>
              </Select>
            </div>
            {filtered ? (
              <button
                type="button"
                onClick={resetFilters}
                className="min-h-10 text-sm text-accent underline-offset-2 hover:underline"
              >
                Clear filters
              </button>
            ) : null}
            {groups.length === 0 ? (
              <EmptyState>No firearms match this filter.</EmptyState>
            ) : (
              <ul className="divide-y divide-ink-600 overflow-hidden rounded-lg border border-ink-600 bg-ink-900/30">
                {groups.slice(0, maxMakers).map((g) => (
                  <MakerRow
                    key={g.brand}
                    group={g}
                    hidden={hidden}
                    autoOpen={autoOpen}
                    filtered={filtered}
                    setMany={setMany}
                  />
                ))}
              </ul>
            )}
            {groups.length > maxMakers ? (
              <Button onClick={() => setMaxMakers(maxMakers + 40)}>
                Show more makers ({groups.length - maxMakers} left)
              </Button>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}

const MakerRow = memo(function MakerRow({
  group,
  hidden,
  autoOpen,
  filtered,
  setMany,
}: {
  group: MakerGroup;
  hidden: ReadonlySet<string>;
  autoOpen: boolean;
  filtered: boolean;
  setMany(ids: readonly string[], visible: boolean): void;
}) {
  const [override, setOverride] = useState<boolean | null>(null);
  const open = override ?? autoOpen;
  const all = group.families.flatMap((f) => f.rows);
  const shown = countShown(all, hidden);
  const ids = all.map((f) => f.id);
  return (
    <li className="[contain-intrinsic-size:auto_56px] [content-visibility:auto]">
      <div className="flex items-center gap-3 px-3 py-1.5 sm:px-4">
        <Disclosure
          open={open}
          onToggle={() => setOverride(!open)}
          label={`${open ? "Collapse" : "Expand"} ${group.brand}`}
          className="flex-1"
        >
          <span className="block font-display font-semibold text-fog-50">
            {group.brand}
          </span>
          <span className="gs-num block text-xs text-fog-400">
            {group.count} {group.count === 1 ? "model" : "models"} ·{" "}
            {group.families.length}{" "}
            {group.families.length === 1 ? "line" : "lines"} ·{" "}
            {group.researched} researched · {shown} shown
          </span>
        </Disclosure>
        <Switch
          className={`relative ${HIT_AREA}`}
          checked={shown === all.length}
          onCheckedChange={(v) => setMany(ids, v)}
          aria-label={`${shown === all.length ? "Hide" : "Show"} ${filtered ? "matching " : "all "}${group.brand} models`}
        />
      </div>
      {open ? (
        <ul className="divide-y divide-ink-700 border-t border-ink-700 bg-ink-900/40">
          {group.families.map((fam) => (
            <FamilyRow
              key={fam.key}
              fam={fam}
              hidden={hidden}
              autoOpen={autoOpen && fam.rows.length <= 8}
              setMany={setMany}
            />
          ))}
        </ul>
      ) : null}
    </li>
  );
});

function FamilyRow({
  fam,
  hidden,
  autoOpen,
  setMany,
}: {
  fam: FamilyGroup;
  hidden: ReadonlySet<string>;
  autoOpen: boolean;
  setMany(ids: readonly string[], visible: boolean): void;
}) {
  const [override, setOverride] = useState<boolean | null>(null);
  const open = override ?? autoOpen;
  if (fam.rows.length === 1) {
    const f = fam.rows[0];
    return <FirearmRow f={f} shown={!hidden.has(f.id)} setMany={setMany} />;
  }
  const shown = countShown(fam.rows, hidden);
  const researched = fam.rows.filter((f) => f.status === "researched").length;
  const ids = fam.rows.map((f) => f.id);
  return (
    <li>
      <div className="flex items-center gap-3 py-1 pl-6 pr-3 sm:pl-9 sm:pr-4">
        <Disclosure
          open={open}
          onToggle={() => setOverride(!open)}
          label={`${open ? "Collapse" : "Expand"} ${fam.family} variants`}
          className="flex-1"
        >
          <span className="block font-display font-semibold text-fog-100">
            {fam.family}
          </span>
          <span className="gs-num block text-xs text-fog-400">
            {fam.rows.length} variants · {researched} researched · {shown} shown
          </span>
        </Disclosure>
        <Switch
          className={`relative ${HIT_AREA}`}
          checked={shown === fam.rows.length}
          onCheckedChange={(v) => setMany(ids, v)}
          aria-label={`${shown === fam.rows.length ? "Hide" : "Show"} all ${fam.family} variants`}
        />
      </div>
      {open ? (
        <ul className="divide-y divide-ink-700 border-t border-ink-700">
          {fam.rows.map((f) => (
            <FirearmRow
              key={f.id}
              f={f}
              shown={!hidden.has(f.id)}
              setMany={setMany}
              nested
            />
          ))}
        </ul>
      ) : null}
    </li>
  );
}

function FirearmRow({
  f,
  shown,
  setMany,
  nested,
}: {
  f: Firearm;
  shown: boolean;
  setMany(ids: readonly string[], visible: boolean): void;
  nested?: boolean;
}) {
  const src = f.sources[0];
  const detail = [f.generation, f.variant].filter(Boolean).join(" · ");
  return (
    <li
      className={`flex items-center gap-3 py-2 pr-3 sm:pr-4 ${nested ? "pl-10 sm:pl-14" : "pl-6 sm:pl-9"} ${shown ? "" : "bg-ink-900/60"}`}
    >
      <div className="min-w-0 flex-1">
        <p
          className={`font-display font-semibold ${shown ? "text-fog-50" : "text-fog-400 line-through decoration-fog-500/50"}`}
        >
          {f.model}
        </p>
        <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-fog-400">
          <span>{typeLabel(f)}</span>
          {detail ? <span>{detail}</span> : null}
          {f.status === "researched" ? (
            <>
              <span className="gs-num">{f.caliber}</span>
              {src ? (
                <a
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={SOURCE_LINK}
                >
                  <span>{src.publisher}</span>
                  <ExternalLink size={12} aria-hidden="true" />
                </a>
              ) : null}
            </>
          ) : (
            <Badge tone="warn">Not yet researched</Badge>
          )}
          {f.origin === "agent" ? (
            <Badge tone="accent">Found by lookup</Badge>
          ) : null}
        </div>
      </div>
      <Switch
        className={`relative ${HIT_AREA}`}
        checked={shown}
        onCheckedChange={(v) => setMany([f.id], v)}
        aria-label={`Show ${f.brand} ${f.model} to customers`}
      />
    </li>
  );
}
