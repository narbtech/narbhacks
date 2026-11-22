"use client";

import {
  ArrowRight,
  CircleCheck,
  CircleDashed,
  CircleMinus,
  CircleX,
  LoaderCircle,
  SearchX,
  Sparkles,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { AgentStep, Firearm } from "../../contracts";
import {
  type LookupOptions,
  type LookupResult,
  lookupFirearm,
} from "../../discovery/lookup";
import { Button } from "../kit/button";
import { cn } from "../kit/cn";
import { chooseFirearm } from "./actions";
import { firearmLine, ListedTag, SourceLink } from "./shared";

type Run =
  | { state: "running"; steps: AgentStep[] }
  | { state: "done"; result: LookupResult }
  | { state: "failed"; message: string }
  | { state: "cancelled" };

const STEP_ICON = {
  queued: CircleDashed,
  running: LoaderCircle,
  done: CircleCheck,
  skipped: CircleMinus,
  failed: CircleX,
} as const;

function Steps({ steps }: { steps: AgentStep[] }) {
  if (!steps.length) return null;
  return (
    <ol className="space-y-1.5">
      {steps.map((s, i) => {
        const Icon = STEP_ICON[s.status];
        return (
          <li key={`${s.agentId}-${i}`} className="flex gap-2 text-sm">
            <Icon
              size={15}
              aria-label={s.status}
              className={cn(
                "mt-0.5 shrink-0",
                s.status === "running" &&
                  "animate-spin text-accent motion-reduce:animate-none",
                s.status === "done" && "text-ok",
                s.status === "failed" && "text-bad",
                (s.status === "queued" || s.status === "skipped") &&
                  "text-fog-500"
              )}
            />
            <span className="min-w-0">
              <span className="text-fog-100">{s.title}</span>
              {s.summary ? (
                <span className="block text-xs leading-relaxed text-fog-400">
                  {s.summary}
                </span>
              ) : null}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function FirearmCard({
  firearm,
  onOpen,
}: {
  firearm: Firearm;
  onOpen(): void;
}) {
  const [busy, setBusy] = useState(false);
  return (
    <div className="rounded-md border border-ink-500 bg-ink-900/60 p-3">
      <p className="font-display text-[11px] font-semibold uppercase tracking-[0.14em] text-fog-400">
        {firearm.brand}
      </p>
      <p className="font-display text-base font-medium text-fog-50">
        {firearm.model}
      </p>
      {firearmLine(firearm) ? (
        <p className="mt-0.5 font-mono text-[11px] text-fog-400">
          {firearmLine(firearm)}
        </p>
      ) : null}
      {firearm.status === "listed" ? <ListedTag className="mt-1.5" /> : null}
      <Button
        variant="primary"
        size="sm"
        className="mt-3"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          await chooseFirearm(firearm.id);
          setBusy(false);
          onOpen();
        }}
      >
        {busy ? (
          <LoaderCircle size={14} className="animate-spin" aria-hidden="true" />
        ) : null}
        Open in 3D
      </Button>
    </div>
  );
}

/**
 * Sends the firearm agent to look for a model and shows what it reports:
 * its steps as they arrive, then the firearm or the plain reason it was not
 * found, with the closest stored matches.
 */
export function AgentLookup({
  query,
  forceLive,
  excludeId,
  onOpen,
  onCancel,
}: {
  query: string;
  forceLive?: boolean;
  /** A firearm already on screen, left out of "closest matches". */
  excludeId?: string;
  /** Called after a firearm from the result has been opened. */
  onOpen(): void;
  onCancel(): void;
}) {
  const [run, setRun] = useState<Run>({ state: "running", steps: [] });
  const [attempt, setAttempt] = useState(0);
  const ctrl = useRef<AbortController | null>(null);

  // biome-ignore lint/correctness/useExhaustiveDependencies: restarts on a new query or a retry
  useEffect(() => {
    const c = new AbortController();
    ctrl.current = c;
    setRun({ state: "running", steps: [] });
    const options: LookupOptions = {
      signal: c.signal,
      forceLive,
      onUpdate: (steps) => {
        if (!c.signal.aborted) setRun({ state: "running", steps: [...steps] });
      },
    };
    lookupFirearm(query, options).then(
      (result) => {
        if (!c.signal.aborted) setRun({ state: "done", result });
      },
      (e: unknown) => {
        if (c.signal.aborted) return;
        setRun({
          state: "failed",
          message:
            e instanceof Error && e.message
              ? e.message
              : "The search could not run.",
        });
      }
    );
    return () => c.abort();
  }, [query, forceLive, attempt]);

  const cancel = () => {
    ctrl.current?.abort();
    setRun({ state: "cancelled" });
    onCancel();
  };

  return (
    <section
      className="space-y-3"
      aria-live="polite"
      aria-label="Firearm agent"
    >
      <p className="flex items-center gap-2 font-display text-sm font-medium text-fog-50">
        <Sparkles size={15} className="text-accent" aria-hidden="true" />
        Firearm agent: &ldquo;{query}&rdquo;
      </p>

      {run.state === "running" ? (
        <>
          {run.steps.length ? (
            <Steps steps={run.steps} />
          ) : (
            <p className="flex items-center gap-2 text-sm text-fog-300">
              <LoaderCircle
                size={15}
                className="animate-spin text-accent motion-reduce:animate-none"
                aria-hidden="true"
              />
              Looking…
            </p>
          )}
          <Button size="sm" variant="outline" onClick={cancel}>
            Cancel
          </Button>
        </>
      ) : null}

      {run.state === "failed" ? (
        <div className="space-y-2">
          <p className="text-sm text-bad">{run.message}</p>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setAttempt((n) => n + 1)}
          >
            Try again
          </Button>
        </div>
      ) : null}

      {run.state === "done" ? (
        <Outcome result={run.result} onOpen={onOpen} excludeId={excludeId} />
      ) : null}
    </section>
  );
}

function Outcome({
  result,
  onOpen,
  excludeId,
}: {
  result: LookupResult;
  onOpen(): void;
  excludeId?: string;
}) {
  const found =
    (result.status === "found-local" || result.status === "found-live") &&
    result.firearm;
  const alternatives = result.alternatives.filter(
    (h) =>
      h.firearm &&
      h.firearm.id !== result.firearm?.id &&
      h.firearm.id !== excludeId
  );
  return (
    <div className="space-y-3">
      <Steps steps={result.steps} />
      {found && result.firearm ? (
        <>
          <p className="text-sm text-fog-300">
            {result.status === "found-live" ? (
              <span className="font-display text-xs font-semibold uppercase tracking-[0.12em] text-accent">
                Found by the firearm agent just now
              </span>
            ) : (
              result.message
            )}
          </p>
          <FirearmCard firearm={result.firearm} onOpen={onOpen} />
          {result.status === "found-live" && result.firearm.sources.length ? (
            <div>
              <p className="gs-eyebrow mb-1">Sources it used</p>
              <ul className="space-y-1">
                {result.firearm.sources.map((s) => (
                  <li key={s.url}>
                    <SourceLink source={s} />
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </>
      ) : (
        <p className="flex gap-2 text-sm leading-relaxed text-fog-100">
          <SearchX
            size={16}
            className="mt-0.5 shrink-0 text-warn"
            aria-hidden="true"
          />
          {result.message}
        </p>
      )}
      {alternatives.length ? (
        <div>
          <p className="gs-eyebrow mb-1.5">
            {found ? "Also close" : "Closest in the catalog"}
          </p>
          <ul className="space-y-1">
            {alternatives.slice(0, 6).map((h) =>
              h.firearm ? (
                <li key={h.id}>
                  <AltButton firearm={h.firearm} onOpen={onOpen} />
                </li>
              ) : null
            )}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

function AltButton({ firearm, onOpen }: { firearm: Firearm; onOpen(): void }) {
  return (
    <button
      type="button"
      onClick={async () => {
        await chooseFirearm(firearm.id);
        onOpen();
      }}
      className="flex min-h-10 w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left hover:bg-ink-700"
    >
      <span className="min-w-0 flex-1">
        <span
          className={cn(
            "block text-sm",
            firearm.status === "listed" ? "text-fog-300" : "text-fog-50"
          )}
        >
          {firearm.brand} {firearm.model}
        </span>
        {firearmLine(firearm) ? (
          <span className="block truncate font-mono text-[11px] text-fog-500">
            {firearmLine(firearm)}
          </span>
        ) : null}
      </span>
      <ArrowRight
        size={14}
        className="shrink-0 text-fog-500"
        aria-hidden="true"
      />
    </button>
  );
}
