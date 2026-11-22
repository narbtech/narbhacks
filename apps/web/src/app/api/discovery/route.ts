import type { DiscoveryProvider } from "@/gunsemble/discovery";
import { demoProvider, runDiscovery } from "@/gunsemble/discovery";
import { DiscoveryInput } from "@/gunsemble/discovery/plan";
import { badRequest, json, readJson } from "../_shared/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

let live: Promise<DiscoveryProvider> | undefined;

/** The live provider when a key is configured; the SDK is only loaded then. */
function provider(): Promise<DiscoveryProvider> {
  if (!process.env.ANTHROPIC_API_KEY) return Promise.resolve(demoProvider);
  live ??= import("@/gunsemble/discovery/live-provider.server").then((m) =>
    m.createLiveProvider()
  );
  return live;
}

/** POST /api/discovery (body: DiscoveryRequest) -> DiscoveryRun */
export async function POST(req: Request) {
  const body = await readJson(req);
  if (body === undefined) return badRequest("Body must be JSON.");
  const parsed = DiscoveryInput.safeParse(body);
  if (!parsed.success) return badRequest(parsed.error);
  try {
    const run = await runDiscovery(parsed.data, {
      provider: await provider(),
      signal: req.signal,
    });
    return json(run);
  } catch (e) {
    if (e instanceof Error && e.name === "LiveRateLimitError") {
      return json({ error: e.message }, 429);
    }
    console.error("discovery failed", e);
    return json({ error: "Discovery failed." }, 500);
  }
}
