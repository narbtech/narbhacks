"use client";

import { CornerDownLeft, LoaderCircle, Search } from "lucide-react";
import { useId, useMemo, useRef, useState } from "react";
import * as catalogSearch from "../../catalog/search";
import { type SearchHit, searchCatalog } from "../../catalog/search";
import { useStore } from "../../state/store";
import { useTenant } from "../../state/tenant";
import { Badge } from "../kit/badge";
import { cn } from "../kit/cn";
import { useNav } from "../nav";
import { tour } from "../tour";

const LISTED_NOTE = /\s·\snot yet researched$/i;

/** `popularSearches()` is being added to the search module; use it only once it exists. */
function popular(): string[] {
  const fn = (catalogSearch as unknown as Record<string, unknown>)
    .popularSearches;
  if (typeof fn !== "function") return [];
  try {
    const out: unknown = fn();
    if (!Array.isArray(out)) return [];
    return out
      .map((x) =>
        typeof x === "string"
          ? x
          : x && typeof x === "object"
            ? String(
                (x as { query?: unknown; label?: unknown }).query ??
                  (x as { label?: unknown }).label ??
                  ""
              )
            : ""
      )
      .filter(Boolean)
      .slice(0, 5);
  } catch {
    return [];
  }
}

/** Open a catalog firearm in the configurator. */
export function useOpenFirearm() {
  const nav = useNav();
  const [opening, setOpening] = useState<string | null>(null);
  const open = async (firearmId: string | null) => {
    if (opening) return;
    setOpening(firearmId ?? "*");
    try {
      if (firearmId) await useStore.getState().openFirearm(firearmId);
    } finally {
      nav.go("configurator");
    }
  };
  return { open, opening };
}

export function HeroSearch() {
  const hidden = useTenant((s) => s.tenant.hiddenFirearmIds);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(-1);
  const [openList, setOpenList] = useState(false);
  const { open, opening } = useOpenFirearm();
  const id = useId();
  const listId = `${id}-list`;
  const input = useRef<HTMLInputElement>(null);
  const suggestions = useMemo(popular, []);

  const hits: SearchHit[] = useMemo(
    () =>
      query.trim()
        ? searchCatalog(query, {
            kinds: ["firearm", "family"],
            limit: 8,
            hiddenFirearms: hidden,
          }).filter((h) => h.firearm)
        : [],
    [query, hidden]
  );
  const showList = openList && query.trim().length > 0;

  const choose = (h: SearchHit | undefined) => {
    if (!h?.firearm) return;
    void open(h.firearm.id);
  };

  return (
    <div className="relative" {...tour("home-search")}>
      <form
        aria-label="Search firearms"
        onSubmit={(e) => {
          e.preventDefault();
          if (active >= 0 && hits[active]) choose(hits[active]);
          else void open(null);
        }}
      >
        <label htmlFor={`${id}-q`} className="sr-only">
          Search any firearm
        </label>
        <div className="relative">
          <Search
            size={18}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-fog-400"
            aria-hidden="true"
          />
          <input
            ref={input}
            id={`${id}-q`}
            type="search"
            role="combobox"
            aria-expanded={showList}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={
              showList && active >= 0 ? `${id}-opt-${active}` : undefined
            }
            autoComplete="off"
            spellCheck={false}
            placeholder="Search any firearm: Glock 19, Benelli M4, CZ Shadow 2…"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(-1);
              setOpenList(true);
            }}
            onFocus={() => setOpenList(true)}
            onBlur={() => window.setTimeout(() => setOpenList(false), 120)}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setOpenList(true);
                setActive((a) => Math.min(hits.length - 1, a + 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setActive((a) => Math.max(-1, a - 1));
              } else if (e.key === "Escape") {
                setOpenList(false);
                setActive(-1);
              }
            }}
            className="h-14 w-full rounded-panel border border-ink-500 bg-ink-900 pl-11 pr-24 text-base text-fog-50 shadow-panel placeholder:text-fog-500 hover:border-fog-500 focus:border-accent focus:outline-none [&::-webkit-search-cancel-button]:hidden"
          />
          <span className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 items-center gap-1 rounded border border-ink-500 px-1.5 py-0.5 font-mono text-[11px] text-fog-500 sm:inline-flex">
            {opening ? (
              <LoaderCircle
                size={12}
                className="animate-spin"
                aria-hidden="true"
              />
            ) : (
              <CornerDownLeft size={12} aria-hidden="true" />
            )}
            {opening ? "Opening" : "Enter"}
          </span>
        </div>
      </form>

      {showList ? (
        <div className="absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-panel border border-ink-500 bg-ink-850 shadow-panel">
          {hits.length > 0 ? (
            // biome-ignore lint/a11y/useSemanticElements: ARIA combobox popup; a native select cannot hold this layout
            <div
              id={listId}
              role="listbox"
              aria-label="Matching firearms"
              className="gs-scroll max-h-[min(60vh,420px)] py-1"
            >
              {hits.map((h, i) => {
                const f = h.firearm;
                const listed = f?.status === "listed";
                return (
                  // biome-ignore lint/a11y/useSemanticElements: option inside the ARIA combobox popup
                  <div
                    key={`${h.kind}:${h.id}`}
                    id={`${id}-opt-${i}`}
                    role="option"
                    aria-selected={i === active}
                    tabIndex={-1}
                    onMouseDown={(e) => e.preventDefault()}
                    onMouseEnter={() => setActive(i)}
                    onClick={() => choose(h)}
                    onKeyDown={() => undefined}
                    className={cn(
                      "flex min-h-12 cursor-pointer items-center justify-between gap-3 px-4 py-2",
                      i === active ? "bg-ink-700" : "hover:bg-ink-700"
                    )}
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-[15px] text-fog-50">
                        {h.title}
                      </span>
                      <span className="block truncate text-xs text-fog-400">
                        {h.kind === "family"
                          ? `Model line · ${h.subtitle}`
                          : h.subtitle.replace(LISTED_NOTE, "")}
                      </span>
                    </span>
                    {listed ? (
                      <Badge tone="warn" className="shrink-0">
                        Not yet researched
                      </Badge>
                    ) : h.kind === "family" ? (
                      <Badge className="shrink-0">Line</Badge>
                    ) : null}
                  </div>
                );
              })}
            </div>
          ) : (
            <p id={listId} className="px-4 py-3 text-sm text-fog-300">
              Nothing in the stored catalog matches. Press Enter to open the
              configurator and search there.
            </p>
          )}
          <p className="border-t border-ink-600 px-4 py-2 text-xs text-fog-500">
            Choose a firearm to open it in the configurator.
          </p>
        </div>
      ) : null}

      {openList && !query.trim() && suggestions.length > 0 ? (
        <div className="absolute inset-x-0 top-full z-30 mt-2 rounded-panel border border-ink-500 bg-ink-850 p-3 shadow-panel">
          <p className="gs-eyebrow">Popular searches</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {suggestions.map((sug) => (
              <button
                key={sug}
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  setQuery(sug);
                  setOpenList(true);
                  input.current?.focus();
                }}
                className="min-h-9 rounded border border-ink-600 px-2.5 text-[13px] text-fog-300 hover:border-fog-500 hover:text-fog-50"
              >
                {sug}
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
