/**
 * Entry point for discovery runs. Validates the request, picks a provider
 * (the stored-research demo by default) and streams run snapshots to the UI.
 */
import type { DiscoveryRequest, DiscoveryRun } from "../contracts";
import { demoProvider } from "./demo-provider";
import { DiscoveryInput } from "./plan";

export { DiscoveryInput, phaseOf, planSteps } from "./plan";

export interface DiscoveryProvider {
  mode: "demo" | "live";
  run(
    request: DiscoveryRequest,
    emit: (run: DiscoveryRun) => void,
    signal?: AbortSignal
  ): Promise<DiscoveryRun>;
}

export interface RunDiscoveryOptions {
  /** Called with a fresh snapshot each time a step changes state. */
  onUpdate?(run: DiscoveryRun): void;
  signal?: AbortSignal;
  provider?: DiscoveryProvider;
}

/**
 * Run a discovery request. Throws a ZodError for an invalid request; a
 * cancelled run resolves with the unfinished steps marked "skipped".
 */
export async function runDiscovery(
  request: DiscoveryRequest,
  opts: RunDiscoveryOptions = {}
): Promise<DiscoveryRun> {
  const parsed = DiscoveryInput.parse(request);
  const provider = opts.provider ?? demoProvider;
  return provider.run(parsed, (run) => opts.onUpdate?.(run), opts.signal);
}
