import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { box, Kit } from "../geometry/kit";
import { partToGlb } from "./glb-writer";
import {
  ASSETS,
  AssetRecord,
  type AssetRecordInput,
  assetFor,
  missingAssets,
} from "./manifest";
import { validateGlb } from "./validate";

const base: AssetRecordInput = {
  id: "t",
  productId: "p",
  url: "/models/t.glb",
  format: "glb",
  license: { name: "Test", holder: "Acme", grant: "licensed", attribution: "" },
  source: "test",
  fidelity: "illustrative",
};
const rec = (over: Partial<AssetRecordInput> = {}) =>
  AssetRecord.parse({ ...base, ...over });

function part() {
  return new Kit()
    .add("black", box(-10, 10, 0, 20, -5, 5))
    .add("glass", box(10, 12, 2, 8, -3, 3))
    .build();
}

// Build a GLB from raw JSON (+ optional bin) for deliberately broken files.
function glb(
  json: unknown,
  bin = new Uint8Array(0),
  version = 2,
  magic = 0x46546c67
) {
  const j = new TextEncoder().encode(JSON.stringify(json));
  const jl = (j.length + 3) & ~3;
  const bl = (bin.length + 3) & ~3;
  const total = 12 + 8 + jl + (bin.length ? 8 + bl : 0);
  const out = new ArrayBuffer(total);
  const dv = new DataView(out);
  const u = new Uint8Array(out);
  dv.setUint32(0, magic, true);
  dv.setUint32(4, version, true);
  dv.setUint32(8, total, true);
  dv.setUint32(12, jl, true);
  dv.setUint32(16, 0x4e4f534a, true);
  u.fill(0x20, 20, 20 + jl);
  u.set(j, 20);
  if (bin.length) {
    dv.setUint32(20 + jl, bl, true);
    dv.setUint32(24 + jl, 0x004e4942, true);
    u.set(bin, 28 + jl);
  }
  return out;
}

const tri = (extra: object = {}, prim: object = {}) => ({
  asset: { version: "2.0" },
  scene: 0,
  scenes: [{ nodes: [0] }],
  nodes: [{ mesh: 0 }],
  meshes: [
    { primitives: [{ attributes: { POSITION: 0, NORMAL: 1 }, ...prim }] },
  ],
  accessors: [
    {
      bufferView: 0,
      componentType: 5126,
      count: 3,
      type: "VEC3",
      min: [0, 0, 0],
      max: [0.1, 0.1, 0],
    },
    { bufferView: 1, componentType: 5126, count: 3, type: "VEC3" },
  ],
  bufferViews: [
    { buffer: 0, byteOffset: 0, byteLength: 36 },
    { buffer: 0, byteOffset: 36, byteLength: 36 },
  ],
  buffers: [{ byteLength: 72 }],
  ...extra,
});
const bin72 = new Uint8Array(72);
const codes = (b: ArrayBuffer, r?: AssetRecord) =>
  validateGlb(b, r).issues.map((i) => i.code);

describe("manifest", () => {
  it("accepts a complete record and applies defaults", () => {
    const r = rec();
    expect(r.scaleMm).toBe(1000);
    expect(r.rotate).toEqual([0, 0, 0]);
  });
  it("rejects a record with no licence", () => {
    expect(AssetRecord.safeParse({ ...base, license: undefined }).success).toBe(
      false
    );
  });
  it("rejects missing holder or grant", () => {
    expect(
      rec.bind(null, {
        license: { name: "x", holder: "", grant: "owned", attribution: "" },
      })
    ).toThrow();
    expect(
      AssetRecord.safeParse({
        ...base,
        license: { name: "x", holder: "h", attribution: "" },
      }).success
    ).toBe(false);
  });
  it("rejects cross-origin urls and other formats", () => {
    expect(
      AssetRecord.safeParse({ ...base, url: "https://evil.com/a.glb" }).success
    ).toBe(false);
    expect(
      AssetRecord.safeParse({ ...base, url: "//evil.com/a.glb" }).success
    ).toBe(false);
    expect(AssetRecord.safeParse({ ...base, format: "obj" }).success).toBe(
      false
    );
  });
  it("registered assets are valid and lookups work", () => {
    expect(ASSETS.length).toBeGreaterThan(0);
    expect(assetFor("sample")?.fidelity).toBe("illustrative");
    expect(assetFor("nope")).toBeUndefined();
    expect(missingAssets(["sample", "x"])).toEqual(["x"]);
  });
});

describe("partToGlb round trip", () => {
  it("preserves triangle count and bounds (mm to m)", () => {
    const p = part();
    const report = validateGlb(partToGlb(p), rec());
    expect(report.ok).toBe(true);
    expect(report.stats.meshes).toBe(1);
    expect(report.stats.materials).toBe(2);
    let tris = 0;
    const box3 = new THREE.Box3();
    for (const { geo } of p) {
      tris += geo.getAttribute("position").count / 3;
      geo.computeBoundingBox();
      box3.union(geo.boundingBox as THREE.Box3);
    }
    expect(report.stats.triangles).toBe(tris);
    const b = report.stats.bounds;
    expect(b).not.toBeNull();
    for (let k = 0; k < 3; k++) {
      expect((b?.min[k] ?? 0) * 1000).toBeCloseTo(box3.min.getComponent(k), 3);
      expect((b?.max[k] ?? 0) * 1000).toBeCloseTo(box3.max.getComponent(k), 3);
    }
  });
});

describe("validateGlb", () => {
  const good = partToGlb(part());
  it("passes a good file with no issues", () => {
    const r = validateGlb(good, rec());
    expect(r.ok).toBe(true);
    expect(r.issues).toEqual([]);
    expect(r.stats.generator).toBe("gunsemble partToGlb");
  });
  it("rejects bad magic", () => {
    const b = good.slice(0);
    new DataView(b).setUint32(0, 0x12345678, true);
    expect(codes(b)).toContain("bad-magic");
  });
  it("rejects a truncated file", () => {
    expect(codes(good.slice(0, good.byteLength - 40))).toContain("truncated");
    expect(codes(good.slice(0, 6))).toContain("truncated");
  });
  it("rejects wrong version", () => {
    expect(codes(glb(tri(), bin72, 1))).toContain("bad-version");
  });
  it("rejects required Draco and meshopt", () => {
    expect(
      codes(
        glb(tri({ extensionsRequired: ["KHR_draco_mesh_compression"] }), bin72)
      )
    ).toContain("draco-required");
    expect(
      codes(
        glb(tri({ extensionsRequired: ["EXT_meshopt_compression"] }), bin72)
      )
    ).toContain("meshopt-required");
  });
  it("rejects external buffer and image URIs", () => {
    const c = codes(
      glb(
        tri({
          buffers: [{ byteLength: 72, uri: "x.bin" }],
          images: [{ uri: "t.png" }],
        })
      )
    );
    expect(c.filter((x) => x === "external-uri")).toHaveLength(2);
  });
  it("rejects missing POSITION", () => {
    const j = tri();
    j.meshes[0].primitives[0].attributes = { NORMAL: 1 } as never;
    expect(codes(glb(j, bin72))).toContain("missing-position");
  });
  it("warns on missing normals", () => {
    const j = tri();
    j.meshes[0].primitives[0].attributes = { POSITION: 0 } as never;
    const r = validateGlb(glb(j, bin72));
    expect(r.ok).toBe(true);
    expect(r.issues.map((i) => i.code)).toContain("missing-normals");
  });
  it("errors over the triangle budget", () => {
    const r = validateGlb(good, rec({ maxTriangles: 5 }));
    expect(r.ok).toBe(false);
    expect(r.issues.map((i) => i.code)).toContain("over-budget");
  });
  it("errors on an empty scene", () => {
    const r = validateGlb(
      glb({ asset: { version: "2.0" }, scenes: [{ nodes: [] }], scene: 0 })
    );
    expect(r.ok).toBe(false);
    expect(r.issues.map((i) => i.code)).toContain("empty-scene");
  });
  it("warns on the wrong scale", () => {
    const tiny = validateGlb(good, rec({ scaleMm: 0.001 }));
    expect(tiny.ok).toBe(true);
    expect(tiny.issues.map((i) => i.code)).toContain("suspicious-size");
    const huge = validateGlb(good, rec({ scaleMm: 1e6 }));
    expect(huge.issues.map((i) => i.code)).toContain("suspicious-size");
    expect(validateGlb(good, rec()).issues).toEqual([]);
  });
  it("applies node scale to bounds", () => {
    const j = tri({ nodes: [{ mesh: 0, scale: [10, 10, 10] }] });
    expect(validateGlb(glb(j, bin72)).stats.bounds?.max[0]).toBeCloseTo(1);
  });
  it("detects a bufferView past the BIN chunk", () => {
    const j = tri({
      buffers: [{ byteLength: 72 }],
      bufferViews: [
        { buffer: 0, byteOffset: 0, byteLength: 9999 },
        { buffer: 0, byteOffset: 0, byteLength: 4 },
      ],
    });
    expect(codes(glb(j, bin72))).toContain("buffer-overrun");
  });
});
