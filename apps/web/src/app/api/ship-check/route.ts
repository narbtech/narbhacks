import { z } from "zod";
import { RegulatoryTag } from "@/gunsemble/contracts";
import { shipCheck } from "@/gunsemble/discovery/shipping";
import { badRequest, json, readJson } from "../_shared/http";

const Body = z.object({
  tags: z.array(RegulatoryTag).max(20),
  state: z
    .string()
    .regex(/^[A-Z]{2}$/)
    .optional(),
});

/** POST /api/ship-check { tags, state } -> ShipCheck */
export async function POST(req: Request) {
  const body = await readJson(req);
  if (body === undefined) return badRequest("Body must be JSON.");
  const parsed = Body.safeParse(body);
  if (!parsed.success) return badRequest(parsed.error);
  return json(shipCheck(parsed.data.tags, parsed.data.state));
}
