import { firearms } from "@/gunsemble/catalog";
import { FirearmTypeId } from "@/gunsemble/contracts";
import { badRequest, json } from "../../_shared/http";

/** GET /api/catalog/firearms?type=rifle.ar */
export function GET(req: Request) {
  const type = new URL(req.url).searchParams.get("type");
  if (type === null) return json({ firearms });
  const parsed = FirearmTypeId.safeParse(type);
  if (!parsed.success) return badRequest(parsed.error);
  return json({ firearms: firearms.filter((f) => f.type === parsed.data) });
}
