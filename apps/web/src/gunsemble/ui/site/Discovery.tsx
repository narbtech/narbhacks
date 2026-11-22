"use client";

import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Circle,
  LoaderCircle,
  RotateCcw,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { allResearch, getFirearm } from "../../catalog";
import type { AgentId, VettedListing } from "../../contracts";
import { AGENTS, listingsFor, shipCheck, US_STATES } from "../../discovery";
import { Badge } from "../kit/badge";
import { Button } from "../kit/button";
import { cn } from "../kit/cn";
import { SectionHead, Wrap } from "./parts";

/* ------------------------------------------------------------------ */
/* the demonstration run, built from records stored in the catalog     */
/* ------------------------------------------------------------------ */

const research =
  allResearch().find((r) => r.productId === "op-510c") ??
  allResearch().find((r) => r.productId.startsWith("op-") && r.listings.length);
const product = research?.listings[0]?.title ?? "Holosun HS510C";
const firearm = getFirearm("bcm-recce-16-mcmr");
const STATE = "TX";
const stateName = US_STATES.find((s) => s.code === STATE)?.name ?? STATE;

const listings: VettedListing[] = research
  ? listingsFor({
      listings: research.listings,
      query: product,
      sells: "accessories",
    })
  : [];
const exact = listings.find((l) => l.kind !== "search") ?? listings[0];
const searches = listings.filter((l) => l.kind === "search" && l.vetted);
const ship = shipCheck(research?.regulatory ?? [], STATE);

const SHIP_LABEL: Record<typeof ship.status, string> = {
  "ships-direct": "Ships direct",
  "ships-to-ffl": "Ships to a licensed dealer",
  restricted: "Restricted",
  prohibited: "Prohibited",
  unknown: "No state rule on file",
};

interface Step {
  agent: AgentId;
  finding: React.ReactNode;
}

const STEPS: Step[] = [
  {
    agent: "optics",
    finding: research ? (
      <>
        <span className="text-fog-100">
          {research.specs.length} documented specs from{" "}
          {research.sources.length} source
          {research.sources.length === 1 ? "" : "s"} on file
        </span>
        <ul className="mt-2 grid gap-1 font-mono text-[12px] text-fog-400">
          {research.specs.slice(0, 3).map((s) => (
            <li key={s.label} className="min-w-0">
              <span className="text-fog-500">{s.label}:</span> {s.value}
            </li>
          ))}
        </ul>
      </>
    ) : (
      "No stored research for this optic."
    ),
  },
  {
    agent: "retailer-vetting",
    finding: (
      <>
        <span className="text-fog-100">
          {exact
            ? `${exact.retailerName}: ${exact.vettingNote}`
            : "No listing on file."}
        </span>
        {searches.length > 0 ? (
          <span className="mt-1 block text-fog-400">
            {searches.length} registry seller{searches.length === 1 ? "" : "s"}{" "}
            that passed vetting can be searched for the same item.
          </span>
        ) : null}
      </>
    ),
  },
  {
    agent: "ffl-shipping",
    finding: (
      <>
        <span className="text-fog-100">
          Ship to {stateName}: {SHIP_LABEL[ship.status]}.
        </span>
        <span className="mt-1 block text-fog-400">{ship.summary}</span>
      </>
    ),
  },
];

const STEP_MS = 1500;

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const on = () => setReduced(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return reduced;
}

export function Discovery() {
  // steps completed; starts complete so nothing is hidden before it plays
  const [done, setDone] = useState(STEPS.length);
  const reduced = usePrefersReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  const played = useRef(false);

  const play = useCallback(() => {
    for (const t of timers.current) window.clearTimeout(t);
    timers.current = [];
    setDone(0);
    for (let i = 1; i <= STEPS.length; i++) {
      timers.current.push(window.setTimeout(() => setDone(i), STEP_MS * i));
    }
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting) && !played.current) {
          played.current = true;
          play();
          io.disconnect();
        }
      },
      { threshold: 0.45 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [play, reduced]);

  useEffect(
    () => () => {
      for (const t of timers.current) window.clearTimeout(t);
    },
    []
  );

  const finished = done >= STEPS.length;
  const specialists = (
    Object.values(AGENTS) as (typeof AGENTS)[AgentId][]
  ).filter((a) => a.id !== "orchestrator");

  return (
    <section
      id="discovery"
      aria-labelledby="discovery-title"
      className="scroll-mt-20 border-t border-ink-700 bg-ink-950 py-20 sm:py-28"
    >
      <Wrap className="grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <div className="min-w-0">
          <SectionHead
            id="discovery-title"
            eyebrow="AI-assisted discovery"
            title="Specialists that research, check the seller, then hand over"
            lede={`When a customer asks Gunsemble to find something, an orchestrator picks the specialists the request needs. Each one follows the same research rules: manufacturer documentation first, a source and date for every fact, and silence reported as unknown, never as a fit.`}
          />
          <div className="mt-8 rounded-panel border border-ink-600 bg-ink-900 p-5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="accent">Demonstration</Badge>
              <Badge>Demo mode</Badge>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-fog-300">
              In demo mode the agents replay sourced research stored in the
              catalog: no model is called and nothing is fetched from the web.
              Live research turns on when a model API key is configured.
            </p>
            <p className="mt-3 border-t border-ink-600 pt-3 text-sm leading-relaxed text-fog-300">
              <span className="font-semibold text-fog-100">
                Firearm lookup.
              </span>{" "}
              When a customer searches for a model that is not in the stored
              catalog, the firearms specialist researches it live once a model
              API key is configured; this demo build says plainly that the model
              is not on file instead of guessing.
            </p>
          </div>
          <details className="group mt-4 rounded-panel border border-ink-600 bg-ink-900">
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-5 py-3 font-display text-sm font-semibold text-fog-100 [&::-webkit-details-marker]:hidden">
              All {specialists.length} specialists and what each one does
              <ChevronDown
                size={16}
                className="shrink-0 text-fog-400 transition-transform group-open:rotate-180"
                aria-hidden="true"
              />
            </summary>
            <ul className="grid gap-3 border-t border-ink-600 px-5 py-4">
              {specialists.map((a) => (
                <li key={a.id} className="text-sm leading-snug">
                  <span className="font-display font-semibold text-fog-100">
                    {a.name}
                  </span>{" "}
                  <span className="text-fog-400">{a.role}</span>
                </li>
              ))}
            </ul>
          </details>
        </div>

        {/* the run */}
        <div ref={ref} className="min-w-0">
          <div className="gs-grid relative overflow-hidden rounded-panel border border-ink-600">
            <div className="relative border-b border-ink-600 bg-ink-900/80 px-5 py-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="gs-eyebrow">
                  Demo run, replayed from the catalog
                </p>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={play}
                  aria-label="Replay the demonstration run"
                  className="h-10"
                >
                  <RotateCcw size={14} aria-hidden="true" />
                  Replay
                </Button>
              </div>
              <p className="mt-2 font-display text-lg font-semibold leading-snug text-fog-50">
                Find a {product}
                {firearm ? ` for the ${firearm.brand} ${firearm.model}` : ""},
                shipping to {stateName}
              </p>
            </div>

            <ol className="relative grid gap-px bg-ink-700/60">
              {STEPS.map((s, i) => {
                const agent = AGENTS[s.agent];
                const status =
                  i < done ? "done" : i === done ? "running" : "queued";
                return (
                  <li
                    key={s.agent}
                    className={cn(
                      "grid grid-cols-[28px_minmax(0,1fr)] gap-3 bg-ink-900/90 px-5 py-4 transition-opacity duration-300",
                      status === "queued" && "opacity-50"
                    )}
                  >
                    <StatusDot status={status} />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                        <p className="font-display text-[15px] font-semibold text-fog-50">
                          {agent.name}
                        </p>
                        <p className="gs-eyebrow text-[10px]">
                          {status === "done"
                            ? "Done"
                            : status === "running"
                              ? "Working"
                              : "Queued"}
                        </p>
                      </div>
                      <p className="mt-0.5 text-[13px] leading-snug text-fog-400">
                        {agent.role}
                      </p>
                      <div
                        className={cn(
                          "mt-3 border-l border-ink-500 pl-3 text-sm leading-relaxed transition-opacity duration-300",
                          status !== "done" && "opacity-40"
                        )}
                      >
                        {s.finding}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>

            <div
              className={cn(
                "relative border-t border-ink-600 bg-ink-850/95 p-5 transition-opacity duration-300",
                !finished && "opacity-50"
              )}
            >
              <p className="gs-eyebrow">Result</p>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="font-display text-lg font-semibold text-fog-50">
                    {product}
                  </p>
                  <p className="mt-0.5 text-sm text-fog-400">
                    {exact
                      ? `${exact.kind === "manufacturer-page" ? "Manufacturer's page" : "Product page"} at ${exact.retailerName}`
                      : "No listing on file"}
                  </p>
                </div>
                {exact ? (
                  <Button
                    asChild
                    variant="primary"
                    className={cn(!finished && "pointer-events-none")}
                  >
                    <a
                      href={exact.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      tabIndex={finished ? undefined : -1}
                      aria-disabled={!finished}
                    >
                      Take me to this optic
                      <ArrowUpRight size={16} aria-hidden="true" />
                    </a>
                  </Button>
                ) : null}
              </div>
              {searches.length > 0 ? (
                <p className="mt-3 text-[13px] leading-relaxed text-fog-400">
                  Also searchable at vetted sellers:{" "}
                  {searches
                    .slice(0, 4)
                    .map((l) => l.retailerName)
                    .join(", ")}
                  {searches.length > 4
                    ? ` and ${searches.length - 4} more`
                    : ""}
                  .
                </p>
              ) : null}
            </div>
          </div>
        </div>
      </Wrap>
    </section>
  );
}

function StatusDot({ status }: { status: "done" | "running" | "queued" }) {
  return (
    <span
      className={cn(
        "mt-0.5 grid h-7 w-7 place-items-center rounded-full border",
        status === "done" && "border-accent bg-accent/15 text-accent",
        status === "running" && "border-accent text-accent",
        status === "queued" && "border-ink-500 text-fog-500"
      )}
      aria-hidden="true"
    >
      {status === "done" ? (
        <Check size={14} />
      ) : status === "running" ? (
        <LoaderCircle
          size={14}
          className="animate-spin motion-reduce:animate-none"
        />
      ) : (
        <Circle size={8} />
      )}
    </span>
  );
}
