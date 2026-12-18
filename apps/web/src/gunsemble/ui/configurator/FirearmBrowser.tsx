"use client";

import { ArrowLeft, Search, X } from "lucide-react";
import { useMemo, useState } from "react";
import { firearms as allFirearms, browseTree, getFirearm } from "../../catalog";
import {
  familiesOfMaker,
  familyOf,
  makers,
  searchCatalog,
} from "../../catalog/search";
import type { Firearm } from "../../contracts";
import { useFound } from "../../state/found";
import { useStore } from "../../state/store";
import { Button } from "../kit/button";
import { cn } from "../kit/cn";
import { Input } from "../kit/input";
import { FavouriteButton } from "../profile/FavouriteButton";
import { Capped, FamilyRow, FirearmRow, Group } from "./FirearmRows";
import { useHiddenIds } from "./shared";
import { usePageUi } from "./uiState";

interface Line {
  brand: string;
  family: string;
  firearms: Firearm[];
}

/** File firearms into model lines, alphabetical by maker then line. */
function linesOf(list: Firearm[]): Line[] {
  const by = new Map<string, Line>();
  for (const f of list) {
    const family = familyOf(f);
    const key = `${f.brand}|${family}`;
    const line = by.get(key) ?? { brand: f.brand, family, firearms: [] };
    line.firearms.push(f);
    by.set(key, line);
  }
  return [...by.values()].sort(
    (a, b) => a.brand.localeCompare(b.brand) || a.family.localeCompare(b.family)
  );
}

/** Every catalog firearm, by type or by maker, with a filter. Long lists open in steps. */
export function FirearmBrowser() {
  const hidden = useHiddenIds();
  const focus = usePageUi((s) => s.focus);
  const setFocus = usePageUi((s) => s.setFocus);
  const [q, setQ] = useState("");
  const hiddenList = useMemo(() => [...hidden.firearms], [hidden]);
  // the catalog grows when the agent finds a firearm; re-render when it does
  useFound((s) => s.firearms.length);
  // what this store offers: firearms it has hidden are not counted
  const size = allFirearms.length - hiddenList.length;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="space-y-2.5 border-b border-ink-600 p-3">
        <fieldset
          className="grid min-w-0 grid-cols-2 gap-1 rounded-md bg-ink-900 p-1"
          aria-label="Browse firearms"
        >
          {(
            [
              { id: "type", label: "By type" },
              { id: "maker", label: "By maker" },
            ] as const
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              aria-pressed={focus.by === m.id}
              onClick={() => setFocus({ by: m.id, maker: null, family: null })}
              className={cn(
                "min-h-10 rounded px-2 font-display text-sm font-medium tracking-wide text-fog-400 transition-colors hover:text-fog-100",
                focus.by === m.id && "bg-ink-700 text-fog-50"
              )}
            >
              {m.label}
            </button>
          ))}
        </fieldset>
        <div className="relative">
          <Search
            size={15}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-fog-500"
            aria-hidden="true"
          />
          <Input
            aria-label="Filter firearms"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={`Filter ${size} ${size === 1 ? "firearm" : "firearms"}`}
            className="pl-9 pr-9"
          />
          {q ? (
            <button
              type="button"
              aria-label="Clear filter"
              onClick={() => setQ("")}
              className="absolute right-1 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded text-fog-400 hover:text-fog-100"
            >
              <X size={15} />
            </button>
          ) : null}
        </div>
      </div>
      <div className="gs-scroll min-h-0 flex-1 px-3 pb-4 pt-2">
        {q.trim() ? (
          <Filtered query={q.trim()} hidden={hiddenList} />
        ) : focus.by === "maker" ? (
          <ByMaker hidden={hiddenList} size={size} />
        ) : (
          <ByType hidden={hiddenList} size={size} />
        )}
      </div>
    </div>
  );
}

function Filtered({ query, hidden }: { query: string; hidden: string[] }) {
  const hits = searchCatalog(query, {
    kinds: ["firearm", "family"],
    hiddenFirearms: hidden,
    limit: 80,
  });
  if (!hits.length)
    return (
      <p className="px-1 py-6 text-sm text-fog-400">
        No firearms match &ldquo;{query}&rdquo;.
      </p>
    );
  const hide = new Set(hidden);
  return (
    <div className="space-y-1">
      <p className="px-1 pb-1 text-xs text-fog-500">
        {hits.length >= 80 ? "Top 80 matches" : `${hits.length} matches`}
      </p>
      {hits.map((h) => {
        if (h.kind === "family" && h.firearm) {
          const f = h.firearm;
          const variants = allFirearms.filter(
            (x) =>
              x.brand === f.brand &&
              familyOf(x) === familyOf(f) &&
              !hide.has(x.id)
          );
          return (
            <FamilyRow
              key={`fam:${h.id}`}
              brand={f.brand}
              family={h.title}
              firearms={variants}
              query={query}
            />
          );
        }
        return h.firearm ? (
          <FirearmRow key={h.id} f={h.firearm} query={query} />
        ) : null;
      })}
    </div>
  );
}

function ByType({ hidden, size }: { hidden: string[]; size: number }) {
  // biome-ignore lint/correctness/useExhaustiveDependencies: size tracks catalog growth
  const tree = useMemo(() => browseTree(hidden), [hidden, size]);
  const currentType = useStore((s) => getFirearm(s.build?.firearmId)?.type);
  const [open, setOpen] = useState<Set<string>>(
    () => new Set(currentType ? [currentType] : [])
  );
  const [cls, setCls] = useState("all");
  const toggle = (id: string) =>
    setOpen((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  const count = (id: string) =>
    tree
      .filter((c) => id === "all" || c.id === id)
      .reduce(
        (n, c) => n + c.types.reduce((m, t) => m + t.firearms.length, 0),
        0
      );

  return (
    <>
      <fieldset
        className="mb-2 grid min-w-0 grid-cols-4 gap-1"
        aria-label="Firearm class"
      >
        {[{ id: "all", label: "All" }, ...tree].map((c) => (
          <button
            key={c.id}
            type="button"
            aria-pressed={cls === c.id}
            onClick={() => setCls(c.id)}
            className={cn(
              "flex min-h-10 flex-col items-center justify-center rounded border border-transparent px-1 font-display text-[13px] font-medium text-fog-400 hover:text-fog-100",
              cls === c.id && "border-ink-500 bg-ink-700 text-fog-50"
            )}
          >
            {c.label}
            <span className="gs-num text-[10px] text-fog-500">
              {count(c.id)}
            </span>
          </button>
        ))}
      </fieldset>
      {tree
        .filter((c) => cls === "all" || c.id === cls)
        .map((c) => (
          <div key={c.id} className="pt-2">
            {cls === "all" ? (
              <h2 className="gs-eyebrow px-1 pb-1">{c.label}</h2>
            ) : null}
            {c.types.map((t) => {
              const lines = linesOf(t.firearms);
              return (
                <Group
                  key={t.id}
                  title={t.label}
                  count={t.firearms.length}
                  open={open.has(t.id)}
                  onToggle={() => toggle(t.id)}
                >
                  <Capped
                    items={lines}
                    label="model lines"
                    render={(l) => (
                      <FamilyRow
                        key={`${l.brand}|${l.family}`}
                        brand={l.brand}
                        family={l.family}
                        firearms={l.firearms}
                      />
                    )}
                  />
                </Group>
              );
            })}
          </div>
        ))}
    </>
  );
}

function ByMaker({ hidden, size }: { hidden: string[]; size: number }) {
  const focus = usePageUi((s) => s.focus);
  const setFocus = usePageUi((s) => s.setFocus);
  // biome-ignore lint/correctness/useExhaustiveDependencies: size tracks catalog growth
  const all = useMemo(() => makers(hidden), [hidden, size]);
  const [open, setOpen] = useState<string | null>(null);

  if (focus.maker) {
    const maker = all.find((m) => m.brand === focus.maker);
    const lines = familiesOfMaker(focus.maker, hidden);
    return (
      <div className="space-y-1">
        <Button
          size="sm"
          variant="ghost"
          className="-ml-1"
          onClick={() => setFocus({ maker: null, family: null })}
        >
          <ArrowLeft size={14} aria-hidden="true" /> All makers
        </Button>
        <div className="flex items-center justify-between gap-2">
          <h2 className="px-1 font-display text-lg font-semibold text-fog-50">
            {focus.maker}
          </h2>
          <FavouriteButton maker={focus.maker} />
        </div>
        <p className="px-1 pb-1 text-xs text-fog-500">
          {maker
            ? `${maker.count} firearms, ${maker.researched} researched`
            : "No firearms on file"}
        </p>
        <MakerLines
          key={`${focus.maker}|${focus.family}`}
          lines={lines}
          openFamily={focus.family}
        />
      </div>
    );
  }

  return (
    <div className="space-y-0.5">
      <p className="px-1 pb-1 text-xs text-fog-500">{all.length} makers</p>
      {all.map((m) => (
        <Group
          key={m.brand}
          title={m.brand}
          count={m.count}
          quiet={m.researched === 0}
          open={open === m.brand}
          onToggle={() => setOpen((o) => (o === m.brand ? null : m.brand))}
        >
          {open === m.brand ? (
            <MakerLines
              lines={familiesOfMaker(m.brand, hidden)}
              openFamily={null}
            />
          ) : null}
        </Group>
      ))}
    </div>
  );
}

function MakerLines({
  lines,
  openFamily,
}: {
  lines: Line[];
  openFamily: string | null;
}) {
  // a line the customer asked for goes first
  const ordered = openFamily
    ? [
        ...lines.filter((l) => l.family === openFamily),
        ...lines.filter((l) => l.family !== openFamily),
      ]
    : lines;
  return (
    <div className="space-y-1">
      <Capped
        items={ordered}
        label="model lines"
        render={(l) => (
          <FamilyRow
            key={l.family}
            brand={l.brand}
            family={l.family}
            firearms={l.firearms}
            showBrand={false}
            defaultOpen={l.family === openFamily}
          />
        )}
      />
    </div>
  );
}
