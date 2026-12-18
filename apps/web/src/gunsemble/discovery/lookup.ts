/**
 * Firearm lookup: "find me this gun".
 *
 * Looks in the stored catalog first. When the model is not there, the firearm
 * agent can research it live (server side, needs a model API key) and hand
 * back a sourced record that the configurator can open like any other.
 *
 * The signatures in this file are a contract with the interface.
 */
import { getFirearm } from "../catalog";
import type { SearchHit } from "../catalog/search";
import { type AgentStep, Firearm } from "../contracts";
import { hydrateFound, useFound } from "../state/found";
import {
  closestMatches,
  confidentMatch,
  LookupResponse,
  MAX_QUERY_LENGTH,
} from "./lookup-shared";

export interface LookupResult {
  /**
   * found-local: in the stored catalog. found-live: researched just now.
   * not-found: live research ran and found nothing it could source.
   * unavailable: not in the catalog and live research cannot run here.
   */
  status: "found-local" | "found-live" | "not-found" | "unavailable";
  mode: "demo" | "live";
  query: string;
  firearm?: Firearm;
  /** Closest matches in the stored catalog, best first. */
  alternatives: SearchHit[];
  steps: AgentStep[];
  /** One plain sentence for the customer. */
  message: string;
  /**
   * found-live only: the seeded "listed" record (same brand and model, no
   * specifications) that this researched record stands in for.
   */
  supersedes?: string;
}

export interface LookupOptions {
  onUpdate?: (steps: AgentStep[]) => void;
  signal?: AbortSignal;
  /**
   * Skip the stored-catalog answer and research live, e.g. for a model the
   * catalog only lists by name ("Research this model").
   */
  forceLive?: boolean;
}

/** Where the lookup route lives. */
export const LOOKUP_ENDPOINT = "/api/discovery/firearm";

const UNAVAILABLE =
  "Live lookup is not available in this build, so only the stored catalog was searched.";

/**
 * Find a firearm: a confident stored match answers at once with no network
 * call; anything else goes to the live lookup route. Never throws: when the
 * route cannot be reached (the single-file preview has no server) the result
 * is `unavailable` with the closest stored matches.
 */
export async function lookupFirearm(
  query: string,
  options: LookupOptions = {}
): Promise<LookupResult> {
  hydrateFound();
  const q = query.trim();
  const alternatives = closestMatches(q);
  const local = (
    status: LookupResult["status"],
    message: string,
    steps: AgentStep[] = []
  ): LookupResult => ({
    status,
    mode: "demo",
    query: q,
    alternatives,
    steps,
    message,
  });

  if (!q) return local("not-found", "Type a make and model to search.");
  if (q.length > MAX_QUERY_LENGTH)
    return local(
      "not-found",
      `Search by make and model, in up to ${MAX_QUERY_LENGTH} characters.`
    );

  if (!options.forceLive) {
    const match = confidentMatch(q);
    if (match)
      return {
        ...local(
          "found-local",
          `${match.brand} ${match.model} is in the catalog.`
        ),
        firearm: match,
      };
  }

  let body: unknown;
  let httpStatus = 0;
  try {
    const res = await fetch(LOOKUP_ENDPOINT, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        query: q,
        ...(options.forceLive ? { forceLive: true } : {}),
      }),
      signal: options.signal,
    });
    httpStatus = res.status;
    body = await res.json().catch(() => undefined);
  } catch {
    if (options.signal?.aborted)
      return local("unavailable", "The lookup was cancelled.");
    return local("unavailable", UNAVAILABLE);
  }

  // the route answers 200, or 429 with a result when rate limited; anything else means no lookup ran
  const parsed = LookupResponse.safeParse(body);
  if (!parsed.success || (httpStatus !== 200 && httpStatus !== 429))
    return local("unavailable", UNAVAILABLE);
  const r = parsed.data;
  options.onUpdate?.(r.steps);
  const result: LookupResult = {
    status: r.status,
    mode: r.mode,
    query: q,
    alternatives,
    steps: r.steps,
    message: r.message,
  };

  if (r.status === "found-local") {
    const id = (r.firearm as { id?: unknown } | undefined)?.id;
    const stored = typeof id === "string" ? getFirearm(id) : undefined;
    if (stored) return { ...result, firearm: stored };
    return {
      ...result,
      status: "not-found",
      message: "The match the server named is not in this catalog.",
    };
  }

  if (r.status === "found-live") {
    // validate again here: the response is input like any other
    const checked = Firearm.safeParse(r.firearm);
    if (
      !checked.success ||
      !checked.data.id.startsWith("agent-") ||
      checked.data.status !== "researched" ||
      checked.data.sources.length === 0
    )
      return {
        ...result,
        status: "not-found",
        message:
          "The researched record did not pass this site's checks, so it was not added.",
      };
    useFound.getState().add(checked.data);
    const registered = getFirearm(checked.data.id);
    if (!registered || registered.origin !== "agent")
      return {
        ...result,
        status: "not-found",
        message:
          "The researched record could not be added to the catalog in this browser.",
      };
    const listed = r.supersedes ? getFirearm(r.supersedes) : undefined;
    return {
      ...result,
      firearm: registered,
      ...(listed && listed.status === "listed" && listed.origin !== "agent"
        ? { supersedes: listed.id }
        : {}),
    };
  }

  return result;
}
