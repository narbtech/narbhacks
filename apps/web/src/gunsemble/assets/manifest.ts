/**
 * Registry of licensed GLB models that replace procedural placeholders.
 *
 * An asset cannot be registered without a licence holder and grant: the schema
 * rejects it and `ASSETS` is parsed at module load, so a bad record fails fast.
 */
import { z } from "zod";

const Vec3 = z.tuple([z.number(), z.number(), z.number()]);

export const AssetLicense = z.object({
  name: z.string().trim().min(1, "licence name is required"),
  spdx: z.string().trim().min(1).optional(),
  url: z.string().url().optional(),
  holder: z.string().trim().min(1, "licence holder is required"),
  attribution: z.string().default(""),
  grant: z.enum(["owned", "licensed", "public-domain"], {
    required_error: "licence grant is required",
  }),
});

export const AssetRecord = z.object({
  id: z.string().trim().min(1),
  /** Catalog product whose placeholder this model replaces. */
  productId: z.string().trim().min(1),
  /** Same-origin path to a self-contained GLB. */
  url: z
    .string()
    .regex(
      /^\/(?!\/)[^\s?#:]+\.glb$/i,
      "url must be a same-origin /path/to/file.glb"
    ),
  format: z.literal("glb"),
  license: AssetLicense,
  /** Where the file came from: a URL or a description. */
  source: z.string().trim().min(1, "source is required"),
  /** Only a manufacturer-supplied model may be labelled manufacturer-accurate. */
  fidelity: z.enum(["illustrative", "manufacturer"]),
  /** Millimetres per model unit (glTF is metres, so 1000 for a spec-conformant file). */
  scaleMm: z.number().positive().default(1000),
  /** Euler XYZ degrees applied to bring the model into the app's axes. */
  rotate: Vec3.default([0, 0, 0]),
  /** Offset in millimetres, applied after scale and rotation. */
  offsetMm: Vec3.default([0, 0, 0]),
  maxTriangles: z.number().int().positive().default(50_000),
});

export type AssetRecord = z.infer<typeof AssetRecord>;
export type AssetRecordInput = z.input<typeof AssetRecord>;

const RAW: AssetRecordInput[] = [
  {
    id: "sample-placeholder",
    productId: "sample",
    url: "/models/sample-placeholder.glb",
    format: "glb",
    license: {
      name: "Project-owned",
      holder: "Gunsemble",
      attribution: "Generated from Gunsemble's own procedural geometry.",
      grant: "owned",
    },
    source:
      "Exported by assets/scripts/make-sample.ts from accessory('aimpoint-t2') in geometry/optics.ts",
    fidelity: "illustrative",
    scaleMm: 1000,
    rotate: [0, 0, 0],
    offsetMm: [0, 0, 0],
    maxTriangles: 60_000,
  },
];

export const ASSETS: AssetRecord[] = RAW.map((r) => AssetRecord.parse(r));

const ids = new Set<string>();
for (const a of ASSETS) {
  if (ids.has(a.id)) throw new Error(`duplicate asset id: ${a.id}`);
  ids.add(a.id);
}

/** The registered model for a catalog product, if any. */
export function assetFor(productId: string): AssetRecord | undefined {
  return ASSETS.find((a) => a.productId === productId);
}

/** Product ids that have no registered model (still on the procedural placeholder). */
export function missingAssets(productIds: readonly string[]): string[] {
  return productIds.filter((id) => !assetFor(id));
}
