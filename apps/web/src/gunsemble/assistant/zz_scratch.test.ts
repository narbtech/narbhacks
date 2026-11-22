import { it } from "vitest";
import { firearms } from "../catalog";
import { searchCatalog, searchParts, makers, typeLabel } from "../catalog/search";
it("explore", async () => {
  const byType: Record<string, number> = {};
  const cal: Record<string, number> = {};
  let listed = 0;
  for (const f of firearms) { byType[f.type] = (byType[f.type] ?? 0) + 1; cal[f.caliber] = (cal[f.caliber] ?? 0) + 1; if (f.status === "listed") listed++; }
  console.log(firearms.length, listed, JSON.stringify(byType), makers().length);
  console.log(JSON.stringify(Object.entries(cal).sort((a,b)=>b[1]-a[1]).slice(0,40)));
  for (const q of ["glock 19 gen 5 mos", "glock 19", "benelli m4", "zzzz", "a pistol", "shotgun", "glock", "9mm", "optic", "red dot", "mossberg 590","sig p365"]) {
    const h = searchCatalog(q, { limit: 6 });
    console.log(q, "=>", h.map(x => `${x.kind}:${x.title}[${Math.round(x.score)}]${x.status ?? ""}`).join(" | "));
  }
  for (const q of ["optic", "red dot", "magazine", "glock light"]) {
    const h = await searchParts(q, { limit: 5 });
    console.log(q, "=>", h.map(x => `${x.title}(${x.platform}/${x.slot})`).join(" | "));
  }
  console.log(firearms.find(f=>f.status==="listed")?.id, typeLabel(firearms[0]!));
}, 60000);
