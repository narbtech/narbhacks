import { appendFileSync } from "node:fs";
import { it } from "vitest";
import { BREAKACTION } from "./breakaction";
import { defaultBuild } from "./index";
const log = (...a: unknown[]) => appendFileSync("/tmp/claude-0/-home-user-narbhacks/4c181c5d-d116-577d-8a6c-205aaf26b83c/scratchpad/batest/probe.txt", `${a.join(" ")}\n`);
it("probe", () => {
  const base = defaultBuild(BREAKACTION);
  const t0 = performance.now();
  const a = BREAKACTION.assemble(base);
  log("default ms", Math.round(performance.now() - t0));
  let tris = 0;
  const per: [string, number][] = [];
  for (const p of a.parts) { let t = 0; for (const g of p.geo) t += g.geo.attributes.position.count / 3; tris += t; per.push([p.key, t]); }
  per.sort((x, y) => y[1] - x[1]);
  log("default tris", tris, "top", JSON.stringify(per.slice(0, 5)));
  let worst = 0; let worstK = ""; let maxPart = 0; let maxPartK = "";
  for (const slot of BREAKACTION.slots) for (const o of slot.options) {
    const b = BREAKACTION.reconcile({ ...base, picks: { ...base.picks, [slot.id]: o.id } }).build;
    const s = performance.now();
    const asm = BREAKACTION.assemble(b);
    const ms = performance.now() - s;
    if (ms > worst) { worst = ms; worstK = o.id; }
    for (const p of asm.parts) { let t = 0; for (const g of p.geo) t += g.geo.attributes.position.count / 3; if (t > maxPart) { maxPart = t; maxPartK = `${o.id}:${p.key}`; } }
  }
  log("slowest option", worstK, Math.round(worst), "ms; biggest part", maxPartK, maxPart);
});
import * as ba from "../geometry/breakaction";
it("builders", () => {
  const T = (k: string, f: () => unknown) => { const s = performance.now(); f(); log(k, Math.round(performance.now() - s)); };
  T("receiver-sxs", () => ba.receiver("sxs"));
  T("stock-adj", () => ba.stock("ou", "adjcomb", "furniture"));
  T("stock-monte", () => ba.stock("sxs", "monte", "furniture"));
  T("barrels-26", () => ba.barrels("ou", 26, false, false));
  T("forend-beaver", () => ba.forend("ou", "beaver", "furniture"));
  T("pad-vent", () => ba.recoilPad("ou", "vent", "english"));
  T("guard", () => ba.triggerGuard("sxs", "english"));
});
