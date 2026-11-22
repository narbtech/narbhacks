import { appendFileSync } from "node:fs";
import { it } from "vitest";
import { searchCatalog, searchParts, suggest, popularSearches, searchTokens } from "./search";
const log = (s: string) => appendFileSync("/tmp/claude-0/-home-user-narbhacks/4c181c5d-d116-577d-8a6c-205aaf26b83c/scratchpad/out.txt", s + "\n");
it("p", async () => {
  const qs = ["glock 19 gen 5","g19","glock 19","hk vp9","sig 320","p-320","benelli m4","cz shadow 2","s&w 686","m&p9","m and p 9","ar15 16 inch","ar-15","9mm","12 gauge pump","12ga pump","10/22","1022","glcok 19","remmington 870","semi auto","bolt action","bullpup","carbine","psa","dd","5.56","300 blk","6.5 creedmoor","xyzzyq","glock","sig"];
  for (const q of qs) {
    const t = Date.now();
    const h = searchCatalog(q, { limit: 6 });
    log(`## ${q} [${searchTokens(q).join(",")}] ${Date.now()-t}ms`);
    for (const x of h) log(`  ${x.kind} ${x.score.toFixed(1)} ${x.title} | ${x.subtitle}`);
  }
  for (const q of ["holosun 507","pmag","suppressor","holosun"]) {
    const h = await searchParts(q, { limit: 4 });
    log(`## parts ${q}`);
    for (const x of h) log(`  ${x.score.toFixed(1)} ${x.title} | ${x.subtitle} ${x.platforms?.join(",")}`);
  }
  log("suggest g: " + suggest("g").join(" / ") + " | hk: " + suggest("hk").join(" / ")+ " | sig 3: " + suggest("sig 3").join(" / "));
  log("popular: " + popularSearches().join(" / "));
});
