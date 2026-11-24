"use client";

import {
  ArrowUpRight,
  CircleAlert,
  CircleCheck,
  CircleDashed,
  CircleSlash,
  Loader2,
  MapPin,
  RotateCcw,
  ShieldAlert,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { catalogItems, getRetailer } from "../../catalog";
import type {
  AgentStep,
  DiscoveryRequest,
  DiscoveryRun,
  ProductCategoryId,
  VettedListing,
} from "../../contracts";
import { AGENTS, runDiscovery, US_STATES } from "../../discovery";
import { useSession } from "../../state/session";
import { useStore } from "../../state/store";
import { money } from "../format";
import { Badge } from "../kit/badge";
import { Button } from "../kit/button";
import { cn } from "../kit/cn";
import { Select } from "../kit/input";
import type { FindPanelProps, FindTarget } from "./contracts";
import { listingDestination } from "./listingHost";

const FFL_LINE =
  "Firearms bought online are transferred through a licensed dealer (FFL) you choose at checkout.";
const FINAL_CALL_LINE =
  "The seller and your local licensed dealer make the final call on what can ship to you.";

/** "optic", "light", "stock": the noun that goes in the button label. */
function nounFor(category: ProductCategoryId | undefined): string | null {
  if (!category) return null;
  if (category.startsWith("optic.")) {
    return category === "optic.mount" ? "optic mount" : "optic";
  }
  const map: Partial<Record<ProductCategoryId, string>> = {
    "sight.iron": "sight",
    "light.rifle": "weapon light",
    "light.pistol": "weapon light",
    laser: "laser",
    "grip.fore": "foregrip",
    "grip.rear": "grip",
    stock: "stock",
    handguard: "handguard",
    barrel: "barrel",
    "muzzle.device": "muzzle device",
    "muzzle.suppressor": "suppressor",
    magazine: "magazine",
    "magazine.accessory": "magazine accessory",
    trigger: "trigger",
    "action.part": "part",
    spring: "spring",
    bipod: "bipod",
    sling: "sling",
    ammunition: "ammunition",
    "shell.carrier": "shell carrier",
  };
  return map[category] ?? null;
}

function useCategory(target: FindTarget): ProductCategoryId | undefined {
  const def = useStore((s) => s.def);
  return useMemo(() => {
    if (target.kind !== "product") return undefined;
    for (const slot of def?.slots ?? []) {
      const opt = slot.options.find((o) => o.id === target.productId);
      if (opt) return opt.category ?? slot.category;
    }
    return catalogItems.find((i) => i.id === target.productId)?.category;
  }, [def, target]);
}

const targetKey = (t: FindTarget) =>
  t.kind === "product" ? `p:${t.productId}` : `f:${t.firearmId}`;

const STATUS_ICON = {
  queued: CircleDashed,
  running: Loader2,
  done: CircleCheck,
  skipped: CircleSlash,
  failed: CircleAlert,
} as const;

const GROUPS: { kind: VettedListing["kind"]; title: string }[] = [
  { kind: "manufacturer-page", title: "Manufacturer" },
  { kind: "product-page", title: "Product pages" },
  { kind: "search", title: "Search at vetted retailers" },
];

const fmtDate = (iso: string) => {
  const d = new Date(`${iso}T00:00:00`);
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
};

export function FindPanel({
  target,
  firearmId,
  autoStart = false,
}: FindPanelProps) {
  const shipTo = useSession((s) => s.shipToState);
  const setShipTo = useSession((s) => s.setShipToState);
  const category = useCategory(target);

  const [started, setStarted] = useState(autoStart);
  const [run, setRun] = useState<DiscoveryRun | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const abortRef = useRef<AbortController | null>(null);

  const key = targetKey(target);

  // a different target starts from scratch
  // biome-ignore lint/correctness/useExhaustiveDependencies: key is the trigger
  useEffect(() => {
    abortRef.current?.abort();
    setStarted(autoStart);
    setRun(null);
    setBusy(false);
    setError(null);
  }, [key]);

  useEffect(() => () => abortRef.current?.abort(), []);

  const request = useMemo<DiscoveryRequest>(() => {
    const base = {
      query: target.query.slice(0, 200),
      shipToState: shipTo ?? undefined,
      // the row's state flag reads these same flags: the seller list must too
      regulatory: target.regulatory.length ? target.regulatory : undefined,
    };
    return target.kind === "product"
      ? {
          kind: "find-product",
          productId: target.productId,
          category,
          ...base,
        }
      : { kind: "find-firearm", firearmId: target.firearmId, ...base };
  }, [target, shipTo, category]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: attempt re-triggers a retry
  useEffect(() => {
    if (!started) {
      setBusy(false);
      return;
    }
    const ctrl = new AbortController();
    abortRef.current?.abort();
    abortRef.current = ctrl;
    setBusy(true);
    setError(null);
    runDiscovery(request, {
      signal: ctrl.signal,
      onUpdate: (r) => {
        if (!ctrl.signal.aborted) setRun(r);
      },
    })
      .then((r) => {
        if (ctrl.signal.aborted) return;
        setRun(r);
        setBusy(false);
      })
      .catch((e: unknown) => {
        if (ctrl.signal.aborted) return;
        setError(e instanceof Error ? e.message : "The search could not run.");
        setBusy(false);
      });
    return () => ctrl.abort();
  }, [started, request, attempt]);

  const start = useCallback(() => setStarted(true), []);
  const retry = useCallback(() => {
    setStarted(true);
    setAttempt((n) => n + 1);
  }, []);

  const noun = nounFor(category);
  const label =
    target.kind === "firearm"
      ? "Take me to this firearm"
      : noun
        ? `Take me to this ${noun}`
        : "Find where to buy this";

  const isFirearm = target.kind === "firearm";

  return (
    <section
      aria-label="Find where to buy"
      className="flex flex-col gap-4 text-sm"
    >
      <div>
        <Button
          variant="primary"
          size="lg"
          className="w-full"
          onClick={start}
          disabled={busy}
        >
          {busy ? (
            <Loader2 size={18} className="animate-spin" aria-hidden="true" />
          ) : (
            <MapPin size={18} aria-hidden="true" />
          )}
          {label}
        </Button>
        <p className="mt-2 text-xs text-fog-400">
          Finds <span className="text-fog-300">{target.query}</span> at the
          maker and at sellers we have checked.
          {firearmId ? " Fit with your firearm is shown separately." : null}
        </p>
      </div>

      {started ? (
        <>
          <ModeNotice run={run} />
          <Steps steps={run?.steps ?? []} busy={busy} />
          {error ? (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-md border border-bad/50 bg-bad/10 p-3"
            >
              <CircleAlert size={16} className="mt-0.5 shrink-0 text-bad" />
              <div className="min-w-0 flex-1">
                <p className="text-fog-100">The search did not finish.</p>
                <p className="mt-0.5 text-xs text-fog-400">{error}</p>
              </div>
              <Button size="sm" variant="outline" onClick={retry}>
                <RotateCcw size={14} aria-hidden="true" />
                Try again
              </Button>
            </div>
          ) : null}
          <ShipTo
            isFirearm={isFirearm}
            shipTo={shipTo}
            onChange={setShipTo}
            run={run}
            busy={busy}
          />
          {run ? <Listings run={run} busy={busy} /> : null}
          {run && run.provenance.length > 0 ? <Sources run={run} /> : null}
        </>
      ) : (
        <p className="rounded-md border border-ink-600 bg-ink-900/60 p-3 text-xs text-fog-400">
          Gunsemble never sells this. It links you to the manufacturer and to
          sellers it has checked, and tells you what it could not confirm.
        </p>
      )}
    </section>
  );
}

function latestDate(run: DiscoveryRun): string | null {
  const dates = [
    ...run.provenance.map((p) => p.retrievedAt),
    ...run.listings.map((l) => l.checkedAt),
  ].sort();
  return dates.at(-1) ?? null;
}

function ModeNotice({ run }: { run: DiscoveryRun | null }) {
  if (!run) return null;
  const date = latestDate(run);
  return run.mode === "demo" ? (
    <p className="rounded-md border border-ink-600 bg-ink-900/60 p-3 text-xs text-fog-300">
      <Badge tone="neutral" className="mr-2">
        Demo mode
      </Badge>
      These agents are replaying research stored in the Gunsemble catalog
      {date ? ` (latest check ${fmtDate(date)})` : ""}. They are not searching
      the web right now.
    </p>
  ) : (
    <p className="rounded-md border border-accent/40 bg-accent/5 p-3 text-xs text-fog-300">
      <Badge tone="accent" className="mr-2">
        Live
      </Badge>
      These agents searched live{date ? `; latest source ${fmtDate(date)}` : ""}
      . Results with no source are not shown as fact.
    </p>
  );
}

function Steps({ steps, busy }: { steps: AgentStep[]; busy: boolean }) {
  if (steps.length === 0) {
    return busy ? (
      <p className="flex items-center gap-2 text-xs text-fog-400">
        <Loader2 size={14} className="animate-spin" aria-hidden="true" />
        Starting the specialist agents
      </p>
    ) : null;
  }
  return (
    <div>
      <h3 className="gs-eyebrow mb-2">Agents at work</h3>
      <ol aria-live="polite" className="flex flex-col gap-1.5">
        {steps.map((s) => {
          const def = AGENTS[s.agentId];
          const Icon = STATUS_ICON[s.status];
          return (
            <li
              key={`${s.agentId}:${s.title}`}
              className="flex gap-3 rounded-md border border-ink-600 bg-ink-900/60 p-2.5"
            >
              <Icon
                size={16}
                aria-hidden="true"
                className={cn(
                  "mt-0.5 shrink-0",
                  s.status === "running" && "animate-spin text-accent",
                  s.status === "done" && "text-ok",
                  s.status === "failed" && "text-bad",
                  (s.status === "queued" || s.status === "skipped") &&
                    "text-fog-500"
                )}
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline gap-x-2">
                  <span className="font-display text-sm font-semibold tracking-wide text-fog-100">
                    {def?.name ?? s.agentId}
                  </span>
                  <span className="gs-eyebrow !text-[0.65rem]">{s.status}</span>
                </div>
                <p className="text-xs text-fog-400">{s.title}</p>
                {s.summary ? (
                  <p className="mt-1 text-xs text-fog-300">{s.summary}</p>
                ) : def ? (
                  <p className="mt-1 text-xs text-fog-500">{def.role}</p>
                ) : null}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

const SHIP_TONE = {
  "ships-direct": "ok",
  "ships-to-ffl": "ok",
  restricted: "warn",
  prohibited: "bad",
  unknown: "neutral",
} as const;

const SHIP_LABEL = {
  "ships-direct": "Ships to your address",
  "ships-to-ffl": "Ships to a dealer (FFL)",
  restricted: "Restricted in your state",
  prohibited: "Prohibited in your state",
  unknown: "No state rule on file",
} as const;

function ShipTo({
  isFirearm,
  shipTo,
  onChange,
  run,
  busy,
}: {
  isFirearm: boolean;
  shipTo: string | null;
  onChange(code: string | null): void;
  run: DiscoveryRun | null;
  busy: boolean;
}) {
  const check = run?.shipCheck;
  return (
    <div>
      <h3 className="gs-eyebrow mb-2">Ship-to check</h3>
      <label
        htmlFor="gs-find-state"
        className="mb-1 block text-xs text-fog-400"
      >
        Where would this ship to?
      </label>
      <div className="relative">
        <Select
          id="gs-find-state"
          value={shipTo ?? ""}
          onChange={(e) => onChange(e.target.value || null)}
        >
          <option value="">Choose a state</option>
          {US_STATES.map((s) => (
            <option key={s.code} value={s.code}>
              {s.name}
            </option>
          ))}
        </Select>
      </div>

      {check ? (
        <div
          className={cn(
            "mt-3 rounded-md border bg-ink-900/60 p-3",
            check.status === "prohibited" || check.status === "restricted"
              ? "border-warn/40"
              : "border-ink-600",
            busy && "opacity-60"
          )}
        >
          <Badge tone={SHIP_TONE[check.status]}>
            {check.status === "unknown" ? (
              <ShieldAlert size={12} aria-hidden="true" />
            ) : null}
            {check.status === "restricted" &&
            check.rules.every((r) => r.retailerId)
              ? "Sellers on file do not ship this to your state"
              : SHIP_LABEL[check.status]}
          </Badge>
          <p className="mt-2 text-fog-300">{check.summary}</p>
          {check.status === "unknown" &&
          !check.summary.includes(FINAL_CALL_LINE) ? (
            <p className="mt-2 text-xs text-fog-400">
              No state rule is on file for this, which is not the same as no
              restriction. {FINAL_CALL_LINE}
            </p>
          ) : null}
          {check.rules.length > 0 ? (
            <ul className="mt-3 flex flex-col gap-2">
              {check.rules.map((r) => (
                <li
                  key={r.id}
                  className="border-t border-ink-600 pt-2 text-xs text-fog-300"
                >
                  <p>{r.summary}</p>
                  <a
                    href={r.source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-flex items-center gap-1 text-accent hover:underline"
                  >
                    {r.source.publisher}
                    {r.source.title ? `: ${r.source.title}` : ""}
                    <ArrowUpRight size={12} aria-hidden="true" />
                  </a>
                  <span className="ml-2 text-fog-500">
                    checked {fmtDate(r.lastVerified)}
                  </span>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}

      {isFirearm ? (
        <p className="mt-3 rounded-md border border-ink-600 bg-ink-900/60 p-3 text-xs text-fog-300">
          {FFL_LINE}
        </p>
      ) : null}
    </div>
  );
}

function Listings({ run, busy }: { run: DiscoveryRun; busy: boolean }) {
  const [showAll, setShowAll] = useState(false);
  if (run.listings.length === 0) {
    return busy ? null : (
      <p className="rounded-md border border-ink-600 bg-ink-900/60 p-3 text-xs text-fog-300">
        No seller links were found for this. Try the manufacturer's own site.
      </p>
    );
  }
  return (
    <div className={cn(busy && "opacity-60")}>
      {GROUPS.map((g) => {
        const all = run.listings.filter((l) => l.kind === g.kind);
        if (all.length === 0) return null;
        const rows = showAll ? all : all.slice(0, 5);
        return (
          <div key={g.kind} className="mb-4 last:mb-0">
            <h3 className="gs-eyebrow mb-2">{g.title}</h3>
            <ul className="flex flex-col gap-2">
              {rows.map((l) => (
                <ListingCard key={`${l.retailerId}:${l.url}`} listing={l} />
              ))}
            </ul>
            {all.length > 5 ? (
              <Button
                size="sm"
                variant="ghost"
                className="mt-2"
                aria-expanded={showAll}
                onClick={() => setShowAll((v) => !v)}
              >
                {showAll
                  ? "Show fewer retailers"
                  : `Show all retailers (${all.length})`}
              </Button>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

function ListingCard({ listing: l }: { listing: VettedListing }) {
  const known = getRetailer(l.retailerId);
  const destination = listingDestination(l.url, known?.domain);
  // the maker of the item selling it on its own site is not an unknown
  // third party: it is named for what it is, and the note still says that
  // the seller checks have not been run on it
  const makersOwn = !l.vetted && l.kind === "manufacturer-page";
  return (
    <li
      className={cn(
        "rounded-md border p-3",
        l.vetted || makersOwn
          ? "border-ink-600 bg-ink-900/60"
          : "border-warn/40 bg-ink-900/40"
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-display text-base font-semibold tracking-wide text-fog-50">
          {l.retailerName}
        </span>
        {l.vetted ? (
          <Badge tone="ok">
            <CircleCheck size={12} aria-hidden="true" />
            Vetted
          </Badge>
        ) : makersOwn ? (
          <Badge tone="neutral">Maker&rsquo;s own site</Badge>
        ) : (
          <Badge tone="warn">
            <CircleAlert size={12} aria-hidden="true" />
            Not vetted
          </Badge>
        )}
      </div>
      {l.title ? <p className="mt-1 text-fog-300">{l.title}</p> : null}
      <p className="mt-1 text-xs text-fog-400">{l.vettingNote}</p>
      {!l.vetted && !makersOwn ? (
        <p className="mt-1 text-xs text-warn">
          We have not checked this seller. Not a recommendation.
        </p>
      ) : null}
      {l.shipNote ? (
        <p
          data-testid="listing-ship-note"
          className={cn(
            "mt-2 rounded border px-2 py-1.5 text-xs",
            l.shipNote.blocked
              ? "border-warn/50 text-warn"
              : "border-ink-600 text-fog-300"
          )}
        >
          {l.shipNote.blocked ? (
            <span className="font-semibold">
              Does not ship this to {l.shipNote.state}.{" "}
            </span>
          ) : null}
          {l.shipNote.summary}{" "}
          <a
            href={l.shipNote.source.url}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2"
          >
            Its policy page
          </a>
          , checked {fmtDate(l.shipNote.lastVerified)}.
        </p>
      ) : null}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <p className="text-xs text-fog-500">
          {l.priceUsd ? (
            <span className="gs-num mr-2 text-sm text-fog-100">
              {money(l.priceUsd)}
            </span>
          ) : null}
          {l.priceUsd ? "listed there on " : "Checked "}
          {fmtDate(l.checkedAt)}
          {!l.priceUsd && known?.domain ? ` on ${known.domain}` : ""}
        </p>
        <div className="flex flex-col items-start gap-1 sm:items-end">
          <Button
            asChild
            size="sm"
            variant={l.vetted ? "outline" : "secondary"}
          >
            <a href={l.url} target="_blank" rel="noopener noreferrer">
              Take me to this at {l.retailerName}
              <ArrowUpRight size={14} aria-hidden="true" />
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </Button>
          {destination ? (
            <span
              data-testid="listing-host"
              className="font-mono text-[11px] text-fog-400"
            >
              Opens {destination}
            </span>
          ) : null}
        </div>
      </div>
    </li>
  );
}

function Sources({ run }: { run: DiscoveryRun }) {
  return (
    <div>
      <h3 className="gs-eyebrow mb-2">Sources</h3>
      <ul className="flex flex-col gap-1 text-xs">
        {run.provenance.map((s) => (
          <li key={s.url}>
            <a
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-accent hover:underline"
            >
              {s.publisher}
              {s.title ? `: ${s.title}` : ""}
              <ArrowUpRight size={12} aria-hidden="true" />
            </a>
            <span className="ml-2 text-fog-500">
              retrieved {fmtDate(s.retrievedAt)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
