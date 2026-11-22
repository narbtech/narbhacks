import { retailers } from "@/gunsemble/catalog";
import { json } from "../../_shared/http";

/** GET /api/catalog/retailers */
export function GET() {
  return json({ retailers });
}
