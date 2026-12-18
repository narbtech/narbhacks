import { catalogItems } from "@/gunsemble/catalog";
import { ProductCategoryIdSchema } from "@/gunsemble/contracts";
import { badRequest, json } from "../../_shared/http";

/** GET /api/catalog/items?category=ammunition */
export function GET(req: Request) {
  const category = new URL(req.url).searchParams.get("category");
  if (category === null) return json({ items: catalogItems });
  const parsed = ProductCategoryIdSchema.safeParse(category);
  if (!parsed.success) return badRequest(parsed.error);
  return json({
    items: catalogItems.filter((i) => i.category === parsed.data),
  });
}
