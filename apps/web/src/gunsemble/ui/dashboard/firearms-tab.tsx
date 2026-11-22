"use client";

import { ExternalLink, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { firearms } from "../../catalog";
import { FIREARM_TAXONOMY, type Firearm } from "../../contracts";
import { useTenant } from "../../state/tenant";
import { Badge } from "../kit/badge";
import { Button } from "../kit/button";
import { Input, Select } from "../kit/input";
import { Switch } from "../kit/switch";
import { EmptyState, SOURCE_LINK, VisibilityTally } from "./shared";

export function FirearmsTab() {
  const hiddenIds = useTenant((s) => s.tenant.hiddenFirearmIds);
  const setVisible = useTenant((s) => s.setFirearmVisible);
  const [q, setQ] = useState("");
  const [cls, setCls] = useState("all");
  const hidden = useMemo(() => new Set(hiddenIds), [hiddenIds]);

  const visibleRows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return firearms.filter((f) => {
      if (cls !== "all") {
        const c = FIREARM_TAXONOMY.find((x) => x.id === cls);
        if (!c?.types.some((t) => t.id === f.type)) return false;
      }
      if (!needle) return true;
      return `${f.brand} ${f.model} ${f.caliber}`
        .toLowerCase()
        .includes(needle);
    });
  }, [q, cls]);

  const groups = FIREARM_TAXONOMY.map((c) => ({
    ...c,
    types: c.types
      .map((t) => ({
        ...t,
        rows: visibleRows.filter((f) => f.type === t.id),
      }))
      .filter((t) => t.rows.length > 0),
  })).filter((c) => c.types.length > 0);

  const shownAll = firearms.filter((f) => !hidden.has(f.id)).length;
  const shownNow = visibleRows.filter((f) => !hidden.has(f.id)).length;
  const bulk = (visible: boolean) => {
    for (const f of visibleRows) setVisible(f.id, visible);
  };

  return (
    <div className="space-y-4 pt-4">
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_220px]">
        <div className="relative">
          <Search
            size={16}
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-3 text-fog-500"
          />
          <Input
            aria-label="Search firearms by brand, model or caliber"
            placeholder="Search brand, model or caliber"
            className="pl-9"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <Select
          aria-label="Filter by class"
          value={cls}
          onChange={(e) => setCls(e.target.value)}
        >
          <option value="all">All classes</option>
          {FIREARM_TAXONOMY.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </Select>
      </div>

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-3">
          <VisibilityTally
            shown={shownAll}
            hidden={firearms.length - shownAll}
            scope="all firearms"
          />
          {visibleRows.length !== firearms.length ? (
            <VisibilityTally
              shown={shownNow}
              hidden={visibleRows.length - shownNow}
              scope="current filter"
            />
          ) : null}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            onClick={() => bulk(true)}
            disabled={visibleRows.length === 0}
          >
            Show all in filter ({visibleRows.length})
          </Button>
          <Button
            size="sm"
            onClick={() => bulk(false)}
            disabled={visibleRows.length === 0}
          >
            Hide all in filter ({visibleRows.length})
          </Button>
        </div>
      </div>

      {groups.length === 0 ? (
        <EmptyState>No firearms match this search and filter.</EmptyState>
      ) : (
        groups.map((c) => (
          <div key={c.id} className="space-y-3">
            <h3 className="font-display text-lg font-semibold tracking-wide text-fog-50">
              {c.label}
            </h3>
            {c.types.map((t) => (
              <div key={t.id}>
                <p className="gs-eyebrow mb-1.5">
                  {t.label} · {t.rows.length}
                </p>
                <ul className="divide-y divide-ink-600 overflow-hidden rounded-lg border border-ink-600 bg-ink-850">
                  {t.rows.map((f) => (
                    <FirearmRow
                      key={f.id}
                      f={f}
                      shown={!hidden.has(f.id)}
                      onChange={(v) => setVisible(f.id, v)}
                    />
                  ))}
                </ul>
              </div>
            ))}
          </div>
        ))
      )}
    </div>
  );
}

function FirearmRow({
  f,
  shown,
  onChange,
}: {
  f: Firearm;
  shown: boolean;
  onChange(v: boolean): void;
}) {
  const src = f.sources[0];
  return (
    <li
      className={`grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 px-4 py-3 sm:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1fr)_auto_auto] ${shown ? "" : "bg-ink-900/60"}`}
    >
      <p
        className={`min-w-0 font-display font-semibold ${shown ? "text-fog-50" : "text-fog-400 line-through decoration-fog-500/50"}`}
      >
        {f.brand} {f.model}
      </p>
      <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-1 max-sm:col-span-2 max-sm:row-start-2 sm:contents">
        <p className="gs-num text-sm text-fog-300">{f.caliber}</p>
        <div className="min-w-0 text-sm">
          {src ? (
            <a
              href={src.url}
              target="_blank"
              rel="noopener noreferrer"
              className={SOURCE_LINK}
            >
              <span className="truncate">{src.publisher}</span>
              <ExternalLink size={12} aria-hidden="true" className="shrink-0" />
            </a>
          ) : null}
        </div>
      </div>
      <Badge tone={shown ? "ok" : "warn"} className="hidden sm:inline-flex">
        {shown ? "Shown" : "Hidden"}
      </Badge>
      <Switch
        checked={shown}
        onCheckedChange={onChange}
        aria-label={`Show ${f.brand} ${f.model} to customers`}
      />
    </li>
  );
}
