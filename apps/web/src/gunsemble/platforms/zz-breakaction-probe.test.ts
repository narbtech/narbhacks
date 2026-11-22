import { appendFileSync } from "node:fs";
import { it } from "vitest";
const log = (...a: unknown[]) => appendFileSync("/tmp/claude-0/-home-user-narbhacks/4c181c5d-d116-577d-8a6c-205aaf26b83c/scratchpad/batest/probe.txt", `${a.join(" ")}\n`);
import { BREAKACTION } from "./breakaction";
import { defaultBuild } from "./index";

it("probe", () => {
  const base = defaultBuild(BREAKACTION);
  const combos: Record<string, string>[] = [
    { stock: "ou-st-synth" }, { forend: "ou-fe-round" }, { recoilPad: "ou-pad-adj" },
    { chokes: "ou-ck-ported" }, { sights: "ou-si-hiviz" }, { trigger: "ou-tr-adjsteel" },
    { barrels: "ou-bbl-30" }, { optic: "po-eps" }, { recoilPad: "ou-pad-decel" }, { stock: "ou-st-monte" },
  ];
  for (const c of combos) {
    const t0 = performance.now();
    try {
      const b = BREAKACTION.reconcile({ ...base, picks: { ...base.picks, ...c } }).build;
      const a = BREAKACTION.assemble(b);
      let tris = 0;
      for (const p of a.parts) for (const g of p.geo) tris += g.geo.attributes.position.count / 3;
      log(JSON.stringify(c), "ok", Math.round(performance.now() - t0), "ms", Math.round(tris), "tris");
    } catch (e) {
      log(JSON.stringify(c), "THREW", (e as Error).stack?.split("\n").slice(0, 4).join(" | "));
    }
  }
});
