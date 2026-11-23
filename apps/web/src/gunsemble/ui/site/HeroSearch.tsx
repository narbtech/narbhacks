"use client";

import { CornerDownLeft, LoaderCircle, Search, X } from "lucide-react";
import { useId, useMemo, useRef, useState } from "react";
import * as catalogSearch from "../../catalog/search";
import { type SearchHit, searchCatalog } from "../../catalog/search";
import { useStore } from "../../state/store";
import { useTenant } from "../../state/tenant";
import { Badge } from "../kit/badge";
import { cn } from "../kit/cn";
import { useNav } from "../nav";
import { tour } from "../tour";
import { Sheet } from "./Sheet";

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

export function HeroSearch({ phone }: { phone?: boolean }) {
  const [sheet, setSheet] = useState(false);
  if (!phone) return <SearchCore layout="dropdown" />;
  return (
    <>
      <button
        type="button"
        {...tour("home-search")}
        onClick={() => setSheet(true)}
        className="flex h-14 w-full items-center gap-3 rounded-panel border border-ink-500 bg-ink-900 px-4 text-left text-base text-fog-500 active:border-accent"
      >
        <Search
          size={20}
          className="shrink-0 text-fog-400"
          aria-hidden="true"
        />
        <span className="truncate">
          Search any firearm: Glock 19, Benelli M4…
        </span>
      </button>
      <Sheet open={sheet} onOpenChange={setSheet} title="Search firearms">
        <SearchCore layout="sheet" />
      </Sheet>
    </>
  );
}

function SearchCore({ layout }: { layout: "dropdown" | "sheet" }) {
  const sheet = layout === "sheet";
  const hidden = useTenant((s) => s.tenant.hiddenFirearmIds);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(-1);
  const [openList, setOpenList] = useState(sheet);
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
  const showList = (sheet || openList) && query.trim().length > 0;
  const showSuggestions =
    (sheet || openList) && !query.trim() && suggestions.length > 0;

  const choose = (h: SearchHit | undefined) => {
    if (!h?.firearm) return;
    void open(h.firearm.id);
  };
  const close = () => {
    setOpenList(false);
    setActive(-1);
  };

  const results = (
    <>
      {hits.length > 0 ? (
        // biome-ignore lint/a11y/useSemanticElements: ARIA combobox popup; a native select cannot hold this layout
        <div
          id={listId}
          role="listbox"
          aria-label="Matching firearms"
          className={cn("py-1", !sheet && "gs-scroll max-h-[min(60vh,420px)]")}
        >
          {hits.map((h, i) => {
            const listed = h.firearm?.status === "listed";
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
                  "flex cursor-pointer items-center justify-between gap-3 px-4 py-2",
                  sheet ? "min-h-14 border-b border-ink-800" : "min-h-12",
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
          Nothing in the stored catalog matches. Press Enter (or Go) to open the
          configurator and search there.
        </p>
      )}
      <p className="border-t border-ink-600 px-4 py-2 text-xs text-fog-500">
        Choose a firearm to open it in the configurator.
      </p>
    </>
  );

  const popularList = (
    <div className="p-4">
      <p className="gs-eyebrow">Popular searches</p>
      <div className="mt-2 flex flex-wrap gap-2">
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
            className="min-h-11 rounded-md border border-ink-600 px-3 text-sm text-fog-300 hover:border-fog-500 hover:text-fog-50"
          >
            {sug}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div
      className={cn(!sheet && "relative")}
      {...(sheet ? {} : tour("home-search"))}
    >
      <form
        aria-label="Search firearms"
        className={cn(sheet && "px-3 pt-3")}
        onSubmit={(e) => {
          e.preventDefault();
          // Enter with nothing highlighted opens the best match for what was
          // typed; only an empty box goes to the configurator as it stands
          if (active >= 0 && hits[active]) choose(hits[active]);
          else if (hits[0]) choose(hits[0]);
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
            enterKeyHint="go"
            role="combobox"
            aria-expanded={showList}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={
              showList && active >= 0 ? `${id}-opt-${active}` : undefined
            }
            autoComplete="off"
            spellCheck={false}
            // the sheet exists to type into, so its field takes focus at once
            // biome-ignore lint/a11y/noAutofocus: opened on purpose by the user
            autoFocus={sheet}
            placeholder="Search any firearm: Glock 19, Benelli M4, CZ Shadow 2…"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(-1);
              setOpenList(true);
            }}
            onFocus={() => setOpenList(true)}
            onBlur={() => {
              if (!sheet) window.setTimeout(() => setOpenList(false), 120);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setOpenList(true);
                setActive((a) => Math.min(hits.length - 1, a + 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setActive((a) => Math.max(-1, a - 1));
              } else if (e.key === "Escape" && !sheet) {
                close();
              }
            }}
            className="h-14 w-full rounded-panel border border-ink-500 bg-ink-900 pl-11 pr-4 text-base text-fog-50 placeholder:text-fog-500 hover:border-fog-500 focus:border-accent focus:outline-none sm:pr-24 [&::-webkit-search-cancel-button]:hidden"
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

      {sheet ? (
        <div className="mt-2">
          {showList ? results : showSuggestions ? popularList : null}
        </div>
      ) : showList || showSuggestions ? (
        <div className="absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-panel border border-ink-500 bg-ink-850 shadow-panel">
          <div className="flex items-center border-b border-ink-600 px-1 py-1">
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                close();
                input.current?.blur();
              }}
              className="inline-flex h-10 items-center gap-1.5 rounded-md px-3 text-sm text-fog-300 hover:bg-ink-700 hover:text-fog-50"
            >
              <X size={15} aria-hidden="true" />
              Close
            </button>
          </div>
          {showList ? results : popularList}
        </div>
      ) : null}
    </div>
  );
}
