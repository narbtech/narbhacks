"use client";

import { ChevronDown, ChevronRight, LoaderCircle } from "lucide-react";
import { type ReactNode, useState } from "react";
import type { Firearm } from "../../contracts";
import { useStore } from "../../state/store";
import { cn } from "../kit/cn";
import { FavouriteButton } from "../profile/FavouriteButton";
import { chooseFirearm } from "./actions";
import { firearmLine, Highlight, ListedTag } from "./shared";

/** One firearm. Listed (name-only) records are visibly quieter. */
export function FirearmRow({
  f,
  nested,
  query = "",
}: {
  f: Firearm;
  /** Shown inside its model line: the line name is already above it. */
  nested?: boolean;
  query?: string;
}) {
  const current = useStore((s) => s.build?.firearmId === f.id);
  const loading = useStore((s) => s.status === "loading");
  const [pending, setPending] = useState(false);
  const listed = f.status === "listed";
  const line = firearmLine(f);
  return (
    // the star sits beside the row, not inside it: a button cannot hold a button
    <div className="flex items-center gap-0.5">
      <button
        type="button"
        aria-current={current ? "true" : undefined}
        onClick={async () => {
          setPending(true);
          await chooseFirearm(f.id);
          setPending(false);
        }}
        className={cn(
          "group relative flex min-h-11 min-w-0 flex-1 items-center gap-3 rounded-md border border-transparent px-3 py-1.5 text-left transition-colors hover:border-ink-500 hover:bg-ink-700/60",
          current && "border-accent/50 bg-accent/10 hover:border-accent/70"
        )}
      >
        <span
          className={cn(
            "absolute inset-y-2 left-0 w-0.5 rounded-full",
            current ? "bg-accent" : "bg-transparent"
          )}
          aria-hidden="true"
        />
        <span className="min-w-0 flex-1">
          {nested ? null : (
            <span className="block font-display text-[11px] font-semibold uppercase tracking-[0.14em] text-fog-400">
              {f.brand}
            </span>
          )}
          <span
            className={cn(
              "block font-display leading-tight",
              nested ? "text-sm" : "text-[15px]",
              listed ? "font-normal text-fog-300" : "font-medium text-fog-50"
            )}
          >
            <Highlight text={f.model} query={query} />
          </span>
          {line ? (
            <span className="mt-0.5 block truncate font-mono text-[11px] text-fog-500">
              {line}
            </span>
          ) : null}
          {listed ? <ListedTag className="mt-1" /> : null}
        </span>
        {pending && loading ? (
          <LoaderCircle
            size={16}
            className="shrink-0 animate-spin text-accent"
            aria-label="Loading"
          />
        ) : current ? (
          <span className="shrink-0 font-display text-[10px] font-semibold uppercase tracking-[0.14em] text-accent">
            On screen
          </span>
        ) : (
          <ChevronRight
            size={16}
            className="shrink-0 text-fog-500 group-hover:text-fog-100"
            aria-hidden="true"
          />
        )}
      </button>
      <FavouriteButton firearmId={f.id} size={16} className="h-11" />
    </div>
  );
}

/** A model line: one row that opens to its variants. A line of one is just that firearm. */
export function FamilyRow({
  brand,
  family,
  firearms,
  defaultOpen,
  showBrand = true,
  query = "",
}: {
  brand: string;
  family: string;
  firearms: Firearm[];
  defaultOpen?: boolean;
  showBrand?: boolean;
  query?: string;
}) {
  const currentId = useStore((s) => s.build?.firearmId);
  const holdsCurrent = firearms.some((f) => f.id === currentId);
  const [open, setOpen] = useState(!!defaultOpen || holdsCurrent);
  if (firearms.length === 1 && firearms[0])
    return <FirearmRow f={firearms[0]} query={query} />;
  const researched = firearms.filter((f) => f.status === "researched").length;
  return (
    <div
      className={cn(
        "rounded-md border",
        open ? "border-ink-600 bg-ink-900/40" : "border-transparent"
      )}
    >
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "flex min-h-11 w-full items-center gap-3 rounded-md px-3 py-1.5 text-left transition-colors hover:bg-ink-700/60",
          holdsCurrent && !open && "bg-accent/10"
        )}
      >
        <span className="min-w-0 flex-1">
          {showBrand ? (
            <span className="block font-display text-[11px] font-semibold uppercase tracking-[0.14em] text-fog-400">
              {brand}
            </span>
          ) : null}
          <span
            className={cn(
              "block font-display text-[15px] leading-tight",
              researched ? "font-medium text-fog-50" : "text-fog-300"
            )}
          >
            <Highlight text={family} query={query} />
          </span>
          <span className="mt-0.5 block text-[11px] text-fog-500">
            {firearms.length} variants
            {researched && researched < firearms.length
              ? ` · ${researched} researched`
              : ""}
          </span>
        </span>
        <ChevronDown
          size={16}
          className={cn(
            "shrink-0 text-fog-500 transition-transform",
            open && "rotate-180"
          )}
          aria-hidden="true"
        />
      </button>
      {open ? (
        <ul className="space-y-0.5 px-1.5 pb-1.5">
          {firearms.map((f) => (
            <li key={f.id}>
              <FirearmRow f={f} nested query={query} />
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

const FIRST = 12;

/** A long list that shows its first dozen and offers the rest. */
export function Capped<T>({
  items,
  render,
  label,
}: {
  items: T[];
  render(item: T): ReactNode;
  label: string;
}) {
  const [all, setAll] = useState(false);
  const shown = all ? items : items.slice(0, FIRST);
  return (
    <>
      {shown.map(render)}
      {items.length > FIRST ? (
        <button
          type="button"
          onClick={() => setAll((a) => !a)}
          className="min-h-10 w-full rounded-md px-3 text-left text-sm text-accent hover:bg-ink-700/60"
        >
          {all ? `Show fewer ${label}` : `Show all ${items.length} ${label}`}
        </button>
      ) : null}
    </>
  );
}

/** Collapsible heading with a count. */
export function Group({
  title,
  count,
  open,
  onToggle,
  children,
  quiet,
}: {
  title: string;
  count: number;
  open: boolean;
  onToggle(): void;
  children: ReactNode;
  quiet?: boolean;
}) {
  return (
    <section>
      <button
        type="button"
        aria-expanded={open}
        onClick={onToggle}
        className="flex min-h-10 w-full items-center gap-2 rounded-md px-1 text-left hover:bg-ink-700/40"
      >
        <ChevronRight
          size={14}
          className={cn(
            "shrink-0 text-fog-500 transition-transform",
            open && "rotate-90"
          )}
          aria-hidden="true"
        />
        <span
          className={cn(
            "flex-1 font-display text-sm font-medium tracking-wide",
            quiet ? "text-fog-300" : "text-fog-100"
          )}
        >
          {title}
        </span>
        <span className="gs-num text-xs text-fog-500">{count}</span>
      </button>
      {open ? <div className="space-y-1 pb-2 pl-2">{children}</div> : null}
    </section>
  );
}
