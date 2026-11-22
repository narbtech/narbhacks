/**
 * Shared step lifecycle for every provider: queue, run with bounded
 * concurrency, record results and provenance, report each change.
 *
 * Providers only decide what one specialist does; ordering, deduplication and
 * status bookkeeping live here so demo and live runs behave the same.
 */
import type {
  AgentStep,
  DiscoveryRequest,
  DiscoveryRun,
  Listing,
  ShipCheck,
  SourceRef,
  Verdict,
  VettedListing,
} from "../contracts";
import { AGENTS, type AgentDefinition } from "./agents";
import { mapLimit } from "./concurrency";
import { phaseOf, planSteps } from "./plan";
import { mergeListings, vetListing } from "./vetting";

export type RunUsage = NonNullable<DiscoveryRun["usage"]>;
export type RunIssue = DiscoveryRun["issues"][number];

export interface StepContext {
  request: DiscoveryRequest;
  agent: AgentDefinition;
  /** Listings found by earlier steps, not yet vetted. */
  found: readonly Listing[];
  signal?: AbortSignal;
}

export interface StepResult {
  /** "skipped" when the step had nothing to do; defaults to "done". */
  status?: "done" | "skipped";
  summary: string;
  /** Listings found, to be vetted by the retailer-vetting step. */
  found?: Listing[];
  /** Listings after vetting (retailer-vetting only). */
  listings?: VettedListing[];
  shipCheck?: ShipCheck;
  verdict?: Verdict;
  issues?: RunIssue[];
  provenance?: (SourceRef | undefined)[];
  usage?: RunUsage;
}

export type StepRunner = (
  step: AgentStep,
  ctx: StepContext
) => Promise<StepResult>;

export interface ExecuteOptions {
  mode: DiscoveryRun["mode"];
  runStep: StepRunner;
  emit?: (run: DiscoveryRun) => void;
  signal?: AbortSignal;
  concurrency?: number;
}

const stamp = () => new Date().toISOString();

function runId(): string {
  const c = globalThis.crypto;
  if (c && typeof c.randomUUID === "function") return c.randomUUID();
  return `run-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function dedupeSources(
  sources: readonly (SourceRef | null | undefined)[]
): SourceRef[] {
  const seen = new Set<string>();
  const out: SourceRef[] = [];
  for (const s of sources) {
    if (s && !seen.has(s.url)) {
      seen.add(s.url);
      out.push(s);
    }
  }
  return out;
}

function addUsage(a: RunUsage | undefined, b: RunUsage | undefined) {
  if (!b) return a;
  if (!a) return { ...b };
  return {
    inputTokens: a.inputTokens + b.inputTokens,
    outputTokens: a.outputTokens + b.outputTokens,
    estCostUsd: Math.round((a.estCostUsd + b.estCostUsd) * 1e6) / 1e6,
  };
}

function message(e: unknown): string {
  return e instanceof Error ? e.message : String(e);
}

/** Runs the planned steps for an already-validated request. */
export async function executePlan(
  request: DiscoveryRequest,
  { mode, runStep, emit, signal, concurrency = 4 }: ExecuteOptions
): Promise<DiscoveryRun> {
  const run: DiscoveryRun = {
    id: runId(),
    request,
    mode,
    steps: planSteps(request),
    listings: [],
    issues: [],
    provenance: [],
  };
  const found: Listing[] = [];
  const notify = () => emit?.(structuredClone(run));
  const patch = (i: number, p: Partial<AgentStep>) => {
    run.steps[i] = { ...(run.steps[i] as AgentStep), ...p };
    notify();
  };

  notify();

  const phases = [...new Set(run.steps.map((s) => phaseOf(s.agentId)))].sort();
  for (const phase of phases) {
    const indices = run.steps
      .map((s, i) => (phaseOf(s.agentId) === phase ? i : -1))
      .filter((i) => i >= 0);
    await mapLimit(indices, concurrency, async (i) => {
      const step = run.steps[i] as AgentStep;
      if (signal?.aborted) {
        patch(i, {
          status: "skipped",
          summary: "Cancelled before it started.",
        });
        return;
      }
      patch(i, { status: "running", startedAt: stamp() });
      try {
        const r = await runStep(step, {
          request,
          agent: AGENTS[step.agentId],
          found: [...found],
          signal,
        });
        if (r.found) found.push(...r.found);
        if (r.listings) run.listings = mergeListings(run.listings, r.listings);
        if (r.shipCheck) run.shipCheck = r.shipCheck;
        if (r.verdict) run.verdict = r.verdict;
        if (r.issues) run.issues.push(...r.issues);
        if (r.provenance) {
          run.provenance = dedupeSources([...run.provenance, ...r.provenance]);
        }
        run.usage = addUsage(run.usage, r.usage);
        patch(i, {
          status: r.status ?? "done",
          summary: r.summary,
          finishedAt: stamp(),
        });
      } catch (e) {
        const cancelled = signal?.aborted;
        patch(i, {
          status: cancelled ? "skipped" : "failed",
          summary: cancelled ? "Cancelled." : `Failed: ${message(e)}`,
          finishedAt: stamp(),
        });
      }
    });
  }

  // A specialist found listings but no vetting step ran: label them anyway,
  // so nothing reaches the UI without a vetting note.
  const vettedUrls = new Set(run.listings.map((l) => l.url));
  const unvetted = found.filter((l) => !vettedUrls.has(l.url));
  if (
    unvetted.length &&
    !run.steps.some((s) => s.agentId === "retailer-vetting")
  ) {
    run.listings = mergeListings(
      run.listings,
      unvetted.map((l) => vetListing(l))
    );
    notify();
  }
  return run;
}
