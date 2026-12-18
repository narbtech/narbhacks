/**
 * Builds public/models/sample-placeholder.glb from the project's own
 * accessory('aimpoint-t2') geometry and validates it.
 *
 *   cd apps/web && ../../node_modules/.bin/esbuild src/gunsemble/assets/scripts/make-sample.ts \
 *     --bundle --platform=node --format=esm --external:three --external:three-bvh-csg \
 *     --external:three-mesh-bvh --outfile=./__tmp.mjs && node ./__tmp.mjs; rm -f ./__tmp.mjs
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { accessory } from "../../geometry/accessories";
import { partToGlb } from "../glb-writer";
import { assetFor } from "../manifest";
import { validateGlb } from "../validate";

const out = `${process.cwd()}/public/models/sample-placeholder.glb`;
const glb = partToGlb(accessory("aimpoint-t2").geo, {
  name: "aimpoint-t2-placeholder",
});
mkdirSync(`${process.cwd()}/public/models`, { recursive: true });
writeFileSync(out, new Uint8Array(glb));
const rec = assetFor("sample");
const report = validateGlb(glb, rec);
console.log(out, JSON.stringify(report, null, 2));
if (!report.ok) process.exit(1);
