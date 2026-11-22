import {
  catalogItems,
  dataIssues,
  firearms,
  retailers,
  shipRules,
} from "@/gunsemble/catalog";
import { json } from "../_shared/http";

export const dynamic = "force-dynamic";

export function GET() {
  return json({
    ok: true,
    discovery: process.env.ANTHROPIC_API_KEY ? "live" : "demo",
    catalog: {
      firearms: firearms.length,
      items: catalogItems.length,
      retailers: retailers.length,
      shipRules: shipRules.length,
      rejectedRecords: dataIssues.length,
    },
    time: new Date().toISOString(),
  });
}
