import { z } from "zod";
import type { LookupResult } from "@/gunsemble/discovery/lookup";
import {
  closestMatches,
  MAX_QUERY_LENGTH,
} from "@/gunsemble/discovery/lookup-shared";
import { badRequest, json, readJson } from "../../_shared/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const LookupInput = z.object({
  query: z.string().trim().min(2).max(MAX_QUERY_LENGTH),
  forceLive: z.boolean().optional(),
});

type Lookup = typeof import("@/gunsemble/discovery/lookup.server");
let live: Promise<Lookup> | undefined;

/** Caller key for the rate limit: the first forwarded address, if any. */
function callerOf(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return (fwd || req.headers.get("x-real-ip") || "anonymous").slice(0, 64);
}

/** POST /api/discovery/firearm (body: { query, forceLive? }) -> LookupResult */
export async function POST(req: Request) {
  const body = await readJson(req);
  if (body === undefined) return badRequest("Body must be JSON.");
  const parsed = LookupInput.safeParse(body);
  if (!parsed.success) return badRequest(parsed.error);
  const { query, forceLive } = parsed.data;

  if (!process.env.ANTHROPIC_API_KEY) {
    const result: LookupResult = {
      status: "unavailable",
      mode: "demo",
      query,
      alternatives: closestMatches(query),
      steps: [],
      message:
        "Live firearm research is not switched on for this site, so only the stored catalog was searched.",
    };
    return json(result);
  }

  live ??= import("@/gunsemble/discovery/lookup.server");
  try {
    const { runFirearmLookup } = await live;
    const result = await runFirearmLookup(query, {
      signal: req.signal,
      rateKey: callerOf(req),
      forceLive,
    });
    return json(result);
  } catch (e) {
    if (e instanceof Error && e.name === "LiveRateLimitError") {
      const result: LookupResult = {
        status: "unavailable",
        mode: "live",
        query,
        alternatives: closestMatches(query),
        steps: [],
        message: "Too many live lookups right now. Try again in a minute.",
      };
      return json(result, 429);
    }
    if (req.signal.aborted) return json({ error: "Cancelled." }, 499);
    console.error(
      "firearm lookup failed:",
      e instanceof Error ? e.name : "unknown"
    );
    return json({ error: "Lookup failed." }, 500);
  }
}
