/**
 * Pure GLB validator: parses the container and glTF JSON by hand (no loader)
 * so a file can be vetted before it ever reaches GLTFLoader.
 *
 * Bounds and triangle counts walk the default scene's node tree, applying node
 * transforms, so they reflect what will actually be drawn.
 */
import type { AssetRecord } from "./manifest";

export interface GlbIssue {
  severity: "error" | "warn";
  code: string;
  message: string;
}
export interface GlbStats {
  triangles: number;
  meshes: number;
  materials: number;
  textures: number;
  bounds: {
    min: [number, number, number];
    max: [number, number, number];
  } | null;
  bytes: number;
  generator?: string;
}
export interface GlbReport {
  ok: boolean;
  stats: GlbStats;
  issues: GlbIssue[];
}

/** Extensions three's GLTFLoader handles with no extra decoder set up. */
const SUPPORTED_EXTENSIONS = new Set([
  "KHR_materials_clearcoat",
  "KHR_materials_emissive_strength",
  "KHR_materials_ior",
  "KHR_materials_sheen",
  "KHR_materials_specular",
  "KHR_materials_transmission",
  "KHR_materials_unlit",
  "KHR_materials_volume",
  "KHR_materials_iridescence",
  "KHR_materials_anisotropy",
  "KHR_texture_transform",
  "KHR_lights_punctual",
  "EXT_texture_webp",
  "EXT_texture_avif",
]);

const MAX_TEXTURE_BYTES = 4 * 1024 * 1024;
const MIN_SIZE_MM = 5;
const MAX_SIZE_MM = 1500;

type V3 = [number, number, number];
type Mat = number[]; // column-major 4x4

// biome-ignore lint/suspicious/noExplicitAny: untrusted JSON
type J = any;

function mul(a: Mat, b: Mat): Mat {
  const o = new Array(16).fill(0);
  for (let c = 0; c < 4; c++)
    for (let r = 0; r < 4; r++)
      for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k];
  return o;
}

function nodeMatrix(n: J): Mat {
  if (Array.isArray(n.matrix) && n.matrix.length === 16)
    return n.matrix.map(Number);
  const [tx, ty, tz] = Array.isArray(n.translation) ? n.translation : [0, 0, 0];
  const [qx, qy, qz, qw] = Array.isArray(n.rotation)
    ? n.rotation
    : [0, 0, 0, 1];
  const [sx, sy, sz] = Array.isArray(n.scale) ? n.scale : [1, 1, 1];
  const x2 = qx + qx;
  const y2 = qy + qy;
  const z2 = qz + qz;
  const xx = qx * x2;
  const xy = qx * y2;
  const xz = qx * z2;
  const yy = qy * y2;
  const yz = qy * z2;
  const zz = qz * z2;
  const wx = qw * x2;
  const wy = qw * y2;
  const wz = qw * z2;
  return [
    (1 - (yy + zz)) * sx,
    (xy + wz) * sx,
    (xz - wy) * sx,
    0,
    (xy - wz) * sy,
    (1 - (xx + zz)) * sy,
    (yz + wx) * sy,
    0,
    (xz + wy) * sz,
    (yz - wx) * sz,
    (1 - (xx + yy)) * sz,
    0,
    tx,
    ty,
    tz,
    1,
  ];
}

function xform(m: Mat, p: V3): V3 {
  return [
    m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12],
    m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13],
    m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14],
  ];
}

const isVec3 = (v: unknown): v is V3 =>
  Array.isArray(v) && v.length === 3 && v.every((x) => Number.isFinite(x));

export function validateGlb(
  buffer: ArrayBuffer,
  record?: AssetRecord
): GlbReport {
  const issues: GlbIssue[] = [];
  const stats: GlbStats = {
    triangles: 0,
    meshes: 0,
    materials: 0,
    textures: 0,
    bounds: null,
    bytes: buffer.byteLength,
  };
  const err = (code: string, message: string) =>
    issues.push({ severity: "error", code, message });
  const warn = (code: string, message: string) =>
    issues.push({ severity: "warn", code, message });
  const done = (): GlbReport => ({
    ok: !issues.some((i) => i.severity === "error"),
    stats,
    issues,
  });

  /* ---- container ---- */
  if (buffer.byteLength < 12) {
    err(
      "truncated",
      `file is ${buffer.byteLength} bytes, smaller than the 12-byte GLB header`
    );
    return done();
  }
  const dv = new DataView(buffer);
  if (dv.getUint32(0, true) !== 0x46546c67) {
    err("bad-magic", "missing 'glTF' magic: not a GLB file");
    return done();
  }
  const version = dv.getUint32(4, true);
  if (version !== 2) {
    err("bad-version", `GLB version ${version} is not supported (need 2)`);
    return done();
  }
  const declared = dv.getUint32(8, true);
  if (declared > buffer.byteLength) {
    err(
      "truncated",
      `header declares ${declared} bytes but file has ${buffer.byteLength}`
    );
    return done();
  }
  if (declared < buffer.byteLength) {
    warn(
      "trailing-bytes",
      `${buffer.byteLength - declared} bytes after the declared GLB length`
    );
  }

  let jsonText: string | null = null;
  let binOffset = -1;
  let binLength = 0;
  let off = 12;
  while (off + 8 <= declared) {
    const len = dv.getUint32(off, true);
    const type = dv.getUint32(off + 4, true);
    const start = off + 8;
    if (start + len > declared) {
      err("truncated", "a chunk extends past the end of the file");
      return done();
    }
    if (type === 0x4e4f534a && jsonText === null) {
      jsonText = new TextDecoder().decode(new Uint8Array(buffer, start, len));
    } else if (type === 0x004e4942 && binOffset < 0) {
      binOffset = start;
      binLength = len;
    }
    off = start + len + ((4 - (len % 4)) % 4);
  }
  if (jsonText === null) {
    err("no-json-chunk", "GLB has no JSON chunk");
    return done();
  }
  let gltf: J;
  try {
    gltf = JSON.parse(jsonText);
  } catch {
    err("bad-json", "JSON chunk is not valid JSON");
    return done();
  }
  if (!gltf || typeof gltf !== "object") {
    err("bad-json", "JSON chunk is not an object");
    return done();
  }

  stats.generator =
    typeof gltf.asset?.generator === "string"
      ? gltf.asset.generator
      : undefined;
  if (!gltf.asset || String(gltf.asset.version) !== "2.0") {
    err("bad-asset-version", "glTF asset.version must be 2.0");
  }

  const arr = (x: unknown): J[] => (Array.isArray(x) ? x : []);
  const meshes = arr(gltf.meshes);
  const nodes = arr(gltf.nodes);
  const accessors = arr(gltf.accessors);
  const views = arr(gltf.bufferViews);
  const buffers = arr(gltf.buffers);
  const images = arr(gltf.images);
  stats.meshes = meshes.length;
  stats.materials = arr(gltf.materials).length;
  stats.textures = arr(gltf.textures).length;

  /* ---- extensions ---- */
  for (const ext of arr(gltf.extensionsRequired)) {
    if (ext === "KHR_draco_mesh_compression") {
      err(
        "draco-required",
        "requires Draco compression, which this app does not decode"
      );
    } else if (ext === "EXT_meshopt_compression") {
      err(
        "meshopt-required",
        "requires meshopt compression, which this app does not decode"
      );
    } else if (ext === "KHR_texture_basisu") {
      err(
        "basisu-required",
        "requires KTX2/Basis textures, which this app does not decode"
      );
    } else if (!SUPPORTED_EXTENSIONS.has(ext)) {
      err(
        "unsupported-extension",
        `requires unsupported extension ${String(ext)}`
      );
    }
  }

  /* ---- self-contained ---- */
  buffers.forEach((b, i) => {
    if (typeof b?.uri === "string" && !b.uri.startsWith("data:")) {
      err(
        "external-uri",
        `buffer ${i} references external file '${b.uri}'; a GLB must be self-contained`
      );
    } else if (b?.uri === undefined && i === 0 && binOffset < 0) {
      err("missing-bin", "buffer 0 expects a BIN chunk but the file has none");
    }
  });
  images.forEach((im, i) => {
    if (typeof im?.uri === "string" && !im.uri.startsWith("data:")) {
      err(
        "external-uri",
        `image ${i} references external file '${im.uri}'; a GLB must be self-contained`
      );
    }
  });

  /* ---- buffer ranges (GLB-embedded buffer only) ---- */
  views.forEach((v, i) => {
    const b = buffers[v?.buffer];
    if (!b) {
      err("bad-buffer-view", `bufferView ${i} points at a missing buffer`);
    } else if (b.uri === undefined && v.buffer === 0 && binOffset >= 0) {
      const end = (v.byteOffset ?? 0) + (v.byteLength ?? 0);
      if (end > binLength)
        err(
          "buffer-overrun",
          `bufferView ${i} reads past the end of the BIN chunk`
        );
    }
  });

  /* ---- textures ---- */
  let texBytes = 0;
  for (const im of images) {
    if (im?.bufferView !== undefined)
      texBytes += views[im.bufferView]?.byteLength ?? 0;
    else if (typeof im?.uri === "string" && im.uri.startsWith("data:")) {
      texBytes += Math.floor((im.uri.length * 3) / 4);
    }
  }
  if (texBytes > MAX_TEXTURE_BYTES) {
    warn(
      "textures-large",
      `embedded textures total ${(texBytes / 1048576).toFixed(1)} MB (over 4 MB)`
    );
  }

  /* ---- meshes: triangles, normals, POSITION ---- */
  const meshTris: number[] = [];
  const meshBounds: ({ min: V3; max: V3 } | null)[] = [];
  let missingNormals = false;
  let badMode = false;
  meshes.forEach((m, mi) => {
    let tris = 0;
    let bmin: V3 | null = null;
    let bmax: V3 | null = null;
    for (const p of arr(m?.primitives)) {
      const mode = p.mode ?? 4;
      const posIdx = p.attributes?.POSITION;
      const pos = posIdx === undefined ? undefined : accessors[posIdx];
      if (!pos) {
        err(
          "missing-position",
          `mesh ${mi} has a primitive without a POSITION attribute`
        );
        continue;
      }
      if (p.attributes?.NORMAL === undefined) missingNormals = true;
      if (mode !== 4) {
        badMode = true;
        continue;
      }
      const count =
        p.indices !== undefined ? accessors[p.indices]?.count : pos.count;
      if (Number.isFinite(count)) tris += Math.floor(count / 3);
      if (isVec3(pos.min) && isVec3(pos.max)) {
        bmin = bmin
          ? (bmin.map((v, k) => Math.min(v, pos.min[k])) as V3)
          : ([...pos.min] as V3);
        bmax = bmax
          ? (bmax.map((v, k) => Math.max(v, pos.max[k])) as V3)
          : ([...pos.max] as V3);
      }
    }
    meshTris.push(tris);
    meshBounds.push(bmin && bmax ? { min: bmin, max: bmax } : null);
  });
  if (missingNormals)
    warn(
      "missing-normals",
      "some primitives have no NORMAL; shading will be flat or wrong"
    );
  if (badMode)
    warn(
      "non-triangle-mode",
      "some primitives are not triangle lists and are ignored"
    );

  /* ---- scene walk ---- */
  const sceneIdx = gltf.scene ?? 0;
  const scene = arr(gltf.scenes)[sceneIdx];
  const roots: number[] = arr(scene?.nodes);
  let instances = 0;
  let tris = 0;
  let lo: V3 = [Infinity, Infinity, Infinity];
  let hi: V3 = [-Infinity, -Infinity, -Infinity];
  const walk = (ni: number, parent: Mat, depth: number) => {
    const n = nodes[ni];
    if (!n || depth > 64) return;
    const world = mul(parent, nodeMatrix(n));
    if (n.mesh !== undefined && meshes[n.mesh]) {
      instances++;
      tris += meshTris[n.mesh] ?? 0;
      const b = meshBounds[n.mesh];
      if (b) {
        for (let c = 0; c < 8; c++) {
          const p = xform(world, [
            c & 1 ? b.max[0] : b.min[0],
            c & 2 ? b.max[1] : b.min[1],
            c & 4 ? b.max[2] : b.min[2],
          ]);
          for (let k = 0; k < 3; k++) {
            lo[k] = Math.min(lo[k], p[k]);
            hi[k] = Math.max(hi[k], p[k]);
          }
        }
      }
    }
    for (const c of arr(n.children)) walk(c, world, depth + 1);
  };
  const ident: Mat = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
  for (const r of roots) walk(r, ident, 0);

  if (instances === 0) {
    err("empty-scene", "the default scene contains no meshes");
    return done();
  }
  stats.triangles = tris;
  if (Number.isFinite(lo[0]) && Number.isFinite(hi[0]))
    stats.bounds = { min: lo, max: hi };
  else {
    lo = [0, 0, 0];
    hi = [0, 0, 0];
  }

  /* ---- record-dependent checks ---- */
  if (record) {
    if (tris > record.maxTriangles) {
      err(
        "over-budget",
        `${tris} triangles exceeds the budget of ${record.maxTriangles}`
      );
    }
    if (stats.bounds) {
      const longest = Math.max(
        stats.bounds.max[0] - stats.bounds.min[0],
        stats.bounds.max[1] - stats.bounds.min[1],
        stats.bounds.max[2] - stats.bounds.min[2]
      );
      const mm = longest * record.scaleMm;
      if (mm < MIN_SIZE_MM || mm > MAX_SIZE_MM) {
        warn(
          "suspicious-size",
          `longest side is ${mm.toFixed(2)} mm after scaling (expected ${MIN_SIZE_MM} to ${MAX_SIZE_MM}); probably the wrong unit`
        );
      }
    }
  }
  return done();
}
