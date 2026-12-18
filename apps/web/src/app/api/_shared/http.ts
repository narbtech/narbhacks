/**
 * Small helpers shared by the API route handlers. Responses are JSON; errors
 * carry a message and, for bad input, the zod issues.
 */
import type { ZodError } from "zod";

export function json(body: unknown, status = 200): Response {
  return Response.json(body, {
    status,
    headers: { "cache-control": "no-store" },
  });
}

export function badRequest(error: ZodError | string): Response {
  return typeof error === "string"
    ? json({ error }, 400)
    : json({ error: "Invalid request", issues: error.issues }, 400);
}

/** Request body as JSON, or undefined when it is not valid JSON. */
export async function readJson(req: Request): Promise<unknown> {
  try {
    return await req.json();
  } catch {
    return undefined;
  }
}
