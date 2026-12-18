"use client";

import {
  ArrowLeft,
  Boxes,
  Building2,
  Crosshair,
  Layers,
  LoaderCircle,
  Package,
  Search,
  Sparkles,
  Wrench,
  X,
} from "lucide-react";
import {
  type KeyboardEvent,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { getFirearm, priceOf } from "../../catalog";
import type { SearchHit, SearchKind } from "../../catalog/search";
import { useStore } from "../../state/store";
import { money } from "../format";
import { Button } from "../kit/button";
import { cn } from "../kit/cn";
import { SortControl } from "../SortControl";
import { AgentLookup } from "./AgentLookup";
import { chooseFirearm, showPart } from "./actions";
import { completions, popularSearches, useSearchResults } from "./searchModel";
import { Highlight, ListedTag, platformKind } from "./shared";
import { usePageUi } from "./uiState";

type View =
  | { k: "results" }
  | { k: "agent"; q: string }
  | { k: "part"; hit: SearchHit };
type Row = { key: string; hit?: SearchHit };

const ICON: Record<SearchKind, typeof Crosshair> = {
  firearm: Crosshair,
  family: Layers,
  maker: Building2,
  part: Wrench,
  supply: Package,
};

/** True while the user is typing somewhere, so "/" belongs to that field. */
export function typingIn(target: EventTarget | null) {
  const el = target as HTMLElement | null;
  return (
    !!el &&
    (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))
  );
}

/**
 * The configurator's search: firearms, model lines, makers, parts and
 * supplies, with the firearm agent as the last resort. `dropdown` sits in the
 * desktop header; `sheet` fills the phone's full-screen search.
 */
export function SearchBox({
  layout,
  onDone,
}: {
  layout: "dropdown" | "sheet";
  onDone?(): void;
}) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(layout === "sheet");
  const [active, setActive] = useState(-1);
  const [view, setView] = useState<View>({ k: "results" });
  const input = useRef<HTMLInputElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const listId = useId();
  // results follow the typing after a short pause, so each key stays instant
  const [settled, setSettled] = useState(query);
  useEffect(() => {
    const t = window.setTimeout(() => setSettled(query), 110);
    return () => window.clearTimeout(t);
  }, [query]);
  const { groups, partsPending } = useSearchResults(settled);
  const q = settled.trim();
  const popular = useMemo(() => popularSearches(), []);
  const suggestions = useMemo(
    () =>
      q
        ? completions(q).filter((x) => x.toLowerCase() !== q.toLowerCase())
        : [],
    [q]
  );

  const rows: Row[] = useMemo(() => {
    const out: Row[] = [];
    for (const g of groups)
      for (const hit of g.hits) out.push({ key: `${hit.kind}:${hit.id}`, hit });
    if (q) out.push({ key: "agent" });
    return out;
  }, [groups, q]);

  useEffect(() => {
    setActive(-1);
    // the agent sent after the text just typed stays up while the results catch up
    setView((v) => (v.k === "agent" && v.q === q ? v : { k: "results" }));
  }, [q]);

  const close = () => {
    if (layout === "dropdown") {
      setOpen(false);
      input.current?.blur();
    }
    setView({ k: "results" });
    onDone?.();
  };

  // close the dropdown on a click elsewhere
  useEffect(() => {
    if (layout !== "dropdown" || !open) return;
    const away = (e: PointerEvent) => {
      if (wrap.current && !wrap.current.contains(e.target as Node)) {
        setOpen(false);
        setView({ k: "results" });
      }
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [layout, open]);

  // "/" or Ctrl/Cmd+K focuses the box
  useEffect(() => {
    if (layout !== "dropdown") return;
    const key = (e: globalThis.KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (
        (k === "k" && (e.metaKey || e.ctrlKey)) ||
        (e.key === "/" && !typingIn(e.target))
      ) {
        e.preventDefault();
        input.current?.focus();
        input.current?.select();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [layout]);

  const activate = (row: Row | undefined) => {
    if (!row) return;
    const hit = row.hit;
    if (!hit) {
      // send the agent after what is in the box now, not the text the list last caught up with
      const text = query.trim();
      if (!text) return;
      setSettled(query);
      setView({ k: "agent", q: text });
      return;
    }
    const ui = usePageUi.getState();
    switch (hit.kind) {
      case "firearm":
        close();
        void chooseFirearm(hit.id);
        return;
      case "family":
        ui.browse({ by: "maker", maker: hit.brand ?? null, family: hit.title });
        close();
        return;
      case "maker":
        ui.browse({ by: "maker", maker: hit.brand ?? hit.title, family: null });
        close();
        return;
      case "supply":
        ui.showItem(hit.id);
        close();
        return;
      case "part": {
        const st = useStore.getState();
        if (
          hit.platform &&
          hit.slot &&
          st.def?.id === hit.platform &&
          st.status === "ready"
        ) {
          void showPart(hit.platform, hit.slot, hit.id);
          close();
        } else setView({ k: "part", hit });
        return;
      }
    }
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      if (view.k !== "results") {
        // step back inside the panel rather than closing a surrounding sheet
        e.stopPropagation();
        setView({ k: "results" });
      } else if (layout === "dropdown" && (q || open)) {
        if (q) setQuery("");
        else close();
      } else close();
      return;
    }
    if (view.k !== "results" || !rows.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive((a) => (a + 1) % rows.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => (a <= 0 ? rows.length - 1 : a - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      activate(rows[Math.max(0, active)]);
    }
  };

  // keep the active row in view
  useEffect(() => {
    if (active < 0) return;
    document
      .getElementById(`${listId}-${active}`)
      ?.scrollIntoView({ block: "nearest" });
  }, [active, listId]);

  const showPanel = layout === "sheet" || open;
  let index = -1;

  const body = (
    <div
      className={cn(
        "gs-scroll min-h-0",
        layout === "dropdown"
          ? "max-h-[min(70dvh,640px)] p-2"
          : "flex-1 px-3 pb-6"
      )}
    >
      {view.k === "results" && suggestions.length ? (
        <div className="flex flex-wrap items-center gap-1.5 px-2 pb-1 pt-1">
          <span className="text-xs text-fog-500">Try</span>
          {suggestions.map((x) => (
            <button
              key={x}
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                setQuery(x);
                input.current?.focus();
              }}
              className="min-h-8 rounded-full border border-ink-500 px-2.5 text-xs text-fog-300 hover:border-accent hover:text-accent"
            >
              {x}
            </button>
          ))}
        </div>
      ) : null}
      {view.k === "agent" ? (
        <div className="p-2">
          <BackButton onClick={() => setView({ k: "results" })} />
          <AgentLookup
            query={view.q}
            onOpen={close}
            onCancel={() => setView({ k: "results" })}
          />
        </div>
      ) : view.k === "part" ? (
        <PartElsewhere
          hit={view.hit}
          onBack={() => setView({ k: "results" })}
          onDone={close}
        />
      ) : !q ? (
        <div className="p-2">
          {popular.length ? (
            <>
              <p className="gs-eyebrow mb-2">Popular searches</p>
              <div className="flex flex-wrap gap-1.5">
                {popular.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => {
                      setQuery(p);
                      input.current?.focus();
                    }}
                    className="min-h-9 rounded-full border border-ink-500 px-3 text-sm text-fog-300 hover:border-accent hover:text-accent"
                  >
                    {p}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <p className="text-sm text-fog-400">
              Type a maker, a model, a part or a cartridge, for example a model
              name and its generation.
            </p>
          )}
        </div>
      ) : (
        <>
          {partsPending ||
          groups.some((g) => g.kind === "part" || g.kind === "supply") ? (
            <div className="flex items-center justify-end gap-2 px-2 pb-1 pt-1">
              <span className="text-xs text-fog-500">Parts and supplies</span>
              <SortControl />
            </div>
          ) : null}
          {/* biome-ignore lint/a11y/useSemanticElements: results follow the ARIA listbox pattern driven by aria-activedescendant */}
          <div role="listbox" id={listId} aria-label="Search results">
            {groups.map((g) => (
              // biome-ignore lint/a11y/useSemanticElements: results follow the ARIA listbox pattern driven by aria-activedescendant
              <div
                key={g.kind}
                role="group"
                aria-label={g.label}
                className="mb-1"
              >
                <p className="gs-eyebrow flex items-center justify-between px-2 pb-1 pt-2">
                  {g.label}
                  <span className="gs-num text-fog-500">
                    {g.total > g.hits.length
                      ? `${g.hits.length} of ${g.total}`
                      : g.total}
                  </span>
                </p>
                {g.hits.map((hit) => {
                  index += 1;
                  const i = index;
                  const Icon = ICON[hit.kind];
                  const listed =
                    hit.firearm?.status === "listed" && hit.kind === "firearm";
                  return (
                    // biome-ignore lint/a11y/useSemanticElements: results follow the ARIA listbox pattern driven by aria-activedescendant
                    <div
                      key={`${hit.kind}:${hit.id}`}
                      id={`${listId}-${i}`}
                      role="option"
                      tabIndex={-1}
                      aria-selected={active === i}
                      onMouseMove={() => setActive(i)}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => activate(rows[i])}
                      onKeyDown={() => {}}
                      className={cn(
                        "flex min-h-11 cursor-pointer items-center gap-3 rounded-md px-2 py-1.5",
                        active === i && "bg-ink-700"
                      )}
                    >
                      <Icon
                        size={16}
                        className="shrink-0 text-fog-500"
                        aria-hidden="true"
                      />
                      <span className="min-w-0 flex-1">
                        <span
                          className={cn(
                            "block truncate text-sm",
                            listed ? "text-fog-300" : "text-fog-50"
                          )}
                        >
                          <Highlight text={hit.title} query={q} />
                        </span>
                        <span className="block truncate text-xs text-fog-500">
                          {hit.subtitle.replace(/ · not yet researched$/, "")}
                        </span>
                      </span>
                      {listed ? (
                        <ListedTag className="hidden sm:inline-flex" />
                      ) : null}
                      {hit.kind === "part" && hit.product ? (
                        <span className="gs-num shrink-0 text-xs text-fog-300">
                          {money(priceOf(hit.product).amount)}
                        </span>
                      ) : hit.kind === "supply" && hit.item?.msrpUsd ? (
                        <span className="gs-num shrink-0 text-xs text-fog-300">
                          {money(hit.item.msrpUsd)}
                        </span>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            ))}
            {partsPending ? (
              <p className="flex items-center gap-2 px-2 py-2 text-xs text-fog-500">
                <LoaderCircle
                  size={13}
                  className="animate-spin motion-reduce:animate-none"
                  aria-hidden="true"
                />
                Searching parts and accessories…
              </p>
            ) : null}
            {!groups.length && !partsPending ? (
              <p className="px-2 py-3 text-sm text-fog-400">
                Nothing in the catalog matches &ldquo;{q}&rdquo;.
              </p>
            ) : null}
            {(() => {
              const i = rows.length - 1;
              return (
                // biome-ignore lint/a11y/useSemanticElements: results follow the ARIA listbox pattern driven by aria-activedescendant
                <div
                  id={`${listId}-${i}`}
                  role="option"
                  tabIndex={-1}
                  aria-selected={active === i}
                  onMouseMove={() => setActive(i)}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => activate(rows[i])}
                  onKeyDown={() => {}}
                  className={cn(
                    "mt-1 flex min-h-12 cursor-pointer items-center gap-3 rounded-md border border-dashed border-ink-500 px-2 py-2",
                    active === i && "border-accent/60 bg-ink-700"
                  )}
                >
                  <Sparkles
                    size={16}
                    className="shrink-0 text-accent"
                    aria-hidden="true"
                  />
                  <span className="min-w-0 flex-1 text-sm text-fog-100">
                    Can&rsquo;t find it? Send the firearm agent to look for
                    &ldquo;{query.trim() || q}&rdquo;
                  </span>
                </div>
              );
            })()}
          </div>
        </>
      )}
    </div>
  );

  return (
    <div
      ref={wrap}
      className={cn(
        "relative",
        layout === "sheet" && "flex min-h-0 flex-1 flex-col"
      )}
    >
      <div className={cn("relative", layout === "sheet" && "p-3")}>
        <Search
          size={16}
          className={cn(
            "pointer-events-none absolute top-1/2 -translate-y-1/2 text-fog-500",
            layout === "sheet" ? "left-6" : "left-3"
          )}
          aria-hidden="true"
        />
        <input
          ref={input}
          type="search"
          role="combobox"
          aria-expanded={showPanel}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={
            active >= 0 && view.k === "results"
              ? `${listId}-${active}`
              : undefined
          }
          aria-label="Search firearms, parts, makers"
          placeholder="Search firearms, parts, makers"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          className={cn(
            "h-10 w-full rounded-md border border-ink-500 bg-ink-900 pl-9 pr-10 text-sm text-fog-100 placeholder:text-fog-500 hover:border-fog-500 focus:border-accent focus:outline-none [&::-webkit-search-cancel-button]:hidden",
            layout === "sheet" && "h-12 text-base"
          )}
        />
        {query ? (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => {
              setQuery("");
              input.current?.focus();
            }}
            className={cn(
              "absolute top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded text-fog-400 hover:text-fog-100",
              layout === "sheet" ? "right-5" : "right-1"
            )}
          >
            <X size={15} />
          </button>
        ) : layout === "dropdown" ? (
          <kbd className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 rounded border border-ink-500 px-1.5 font-mono text-[11px] text-fog-500">
            /
          </kbd>
        ) : null}
      </div>
      {showPanel ? (
        layout === "dropdown" ? (
          <div className="gs-glass absolute left-1/2 top-full z-50 mt-2 w-[min(640px,calc(100vw-2rem))] -translate-x-1/2 bg-ink-850/97 shadow-panel">
            {body}
          </div>
        ) : (
          body
        )
      ) : null}
    </div>
  );
}

function BackButton({ onClick }: { onClick(): void }) {
  return (
    <Button size="sm" variant="ghost" onClick={onClick} className="mb-2 -ml-1">
      <ArrowLeft size={14} aria-hidden="true" /> Back to results
    </Button>
  );
}

/** A part found for another kind of firearm: say so, and offer to open one. */
function PartElsewhere({
  hit,
  onBack,
  onDone,
}: {
  hit: SearchHit;
  onBack(): void;
  onDone(): void;
}) {
  const current = useStore((s) => s.def);
  const lastId = usePageUi((s) =>
    hit.platform ? s.lastFirearm[hit.platform] : undefined
  );
  const last = getFirearm(lastId);
  const [state, setState] = useState<"idle" | "busy" | "failed">("idle");
  if (!hit.platform || !hit.slot) return null;
  const kind = platformKind(hit.platform);
  const platform = hit.platform;
  const slot = hit.slot;
  return (
    <div className="space-y-3 p-2">
      <BackButton onClick={onBack} />
      <div className="flex items-start gap-3">
        <Boxes
          size={18}
          className="mt-0.5 shrink-0 text-accent"
          aria-hidden="true"
        />
        <div>
          <p className="font-display text-base font-medium text-fog-50">
            {hit.title}
          </p>
          <p className="mt-1 text-sm leading-relaxed text-fog-300">
            This part is offered for {kind}
            {current
              ? `, and the model on screen is a different kind (${current.name})`
              : ""}
            . Open one to see it fitted.
          </p>
        </div>
      </div>
      <Button
        variant="primary"
        disabled={state === "busy"}
        onClick={async () => {
          setState("busy");
          const ok = await showPart(platform, slot, hit.id);
          if (ok) onDone();
          else setState("failed");
        }}
      >
        {state === "busy" ? (
          <LoaderCircle size={15} className="animate-spin" aria-hidden="true" />
        ) : null}
        {last
          ? `Open the ${last.brand} ${last.model}`
          : `Open an illustrative ${kind.replace(/s$/, "")}`}
      </Button>
      {state === "failed" ? (
        <p className="text-sm text-warn">
          That 3D model could not be opened yet. Try again later.
        </p>
      ) : null}
    </div>
  );
}
