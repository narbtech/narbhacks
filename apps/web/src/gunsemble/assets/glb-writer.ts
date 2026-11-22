/**
 * Minimal GLB writer for the app's procedural parts. No dependencies.
 * Millimetres in, metres out (the app's `scaleMm` for these files is 1000).
 */
import type { PartGeo } from "../geometry/kit";

const COLORS: Record<string, [number, number, number]> = {
  black: [0.05, 0.05, 0.06],
  polymer: [0.07, 0.07, 0.08],
  steel: [0.25, 0.26, 0.28],
  steelBright: [0.7, 0.71, 0.73],
  stainless: [0.75, 0.76, 0.78],
  aluminum: [0.6, 0.62, 0.65],
  glass: [0.3, 0.45, 0.55],
  red: [0.9, 0.1, 0.1],
  brass: [0.8, 0.6, 0.2],
};

const pad4 = (n: number) => (n + 3) & ~3;

export function partToGlb(
  part: PartGeo,
  opts: { name?: string } = {}
): ArrayBuffer {
  const name = opts.name ?? "part";
  const chunks: Float32Array[] = [];
  const bufferViews: object[] = [];
  const accessors: object[] = [];
  const materials: object[] = [];
  const matIndex = new Map<string, number>();
  const prims: object[] = [];
  let byteLength = 0;

  const pushView = (data: Float32Array, target = 34962) => {
    bufferViews.push({
      buffer: 0,
      byteOffset: byteLength,
      byteLength: data.byteLength,
      target,
    });
    chunks.push(data);
    byteLength += data.byteLength;
    return bufferViews.length - 1;
  };

  for (const piece of part) {
    const pos = piece.geo.getAttribute("position");
    if (!pos || pos.count === 0) continue;
    const nor = piece.geo.getAttribute("normal");
    const idx = piece.geo.index;
    // Expand to non-indexed so one layout covers every input.
    const order: number[] = [];
    if (idx) for (let i = 0; i < idx.count; i++) order.push(idx.getX(i));
    else for (let i = 0; i < pos.count; i++) order.push(i);
    const n = order.length - (order.length % 3);
    const p = new Float32Array(n * 3);
    const nn = nor ? new Float32Array(n * 3) : null;
    const min = [Infinity, Infinity, Infinity];
    const max = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < n; i++) {
      const v = order[i];
      const xyz = [pos.getX(v), pos.getY(v), pos.getZ(v)];
      for (let k = 0; k < 3; k++) {
        const m = xyz[k] / 1000;
        p[i * 3 + k] = m;
        if (m < min[k]) min[k] = m;
        if (m > max[k]) max[k] = m;
      }
      if (nn && nor) {
        nn[i * 3] = nor.getX(v);
        nn[i * 3 + 1] = nor.getY(v);
        nn[i * 3 + 2] = nor.getZ(v);
      }
    }
    if (n === 0) continue;
    const attributes: Record<string, number> = {};
    accessors.push({
      bufferView: pushView(p),
      componentType: 5126,
      count: n,
      type: "VEC3",
      min,
      max,
    });
    attributes.POSITION = accessors.length - 1;
    if (nn) {
      accessors.push({
        bufferView: pushView(nn),
        componentType: 5126,
        count: n,
        type: "VEC3",
      });
      attributes.NORMAL = accessors.length - 1;
    }
    let mi = matIndex.get(piece.mat);
    if (mi === undefined) {
      const c = COLORS[piece.mat] ?? [0.5, 0.5, 0.52];
      materials.push({
        name: piece.mat,
        pbrMetallicRoughness: {
          baseColorFactor: [...c, 1],
          metallicFactor:
            piece.mat.startsWith("steel") || piece.mat === "aluminum"
              ? 0.8
              : 0.1,
          roughnessFactor: 0.5,
        },
      });
      mi = materials.length - 1;
      matIndex.set(piece.mat, mi);
    }
    prims.push({ attributes, material: mi, mode: 4 });
  }

  const json: Record<string, unknown> = {
    asset: { version: "2.0", generator: "gunsemble partToGlb" },
    scene: 0,
    scenes: [{ name, nodes: prims.length ? [0] : [] }],
    nodes: prims.length ? [{ name, mesh: 0 }] : [],
    ...(prims.length
      ? {
          meshes: [{ name, primitives: prims }],
          materials,
          accessors,
          bufferViews,
        }
      : {}),
    ...(byteLength ? { buffers: [{ byteLength }] } : {}),
  };

  const enc = new TextEncoder();
  const jsonBytes = enc.encode(JSON.stringify(json));
  const jsonLen = pad4(jsonBytes.length);
  const binLen = pad4(byteLength);
  const total = 12 + 8 + jsonLen + (byteLength ? 8 + binLen : 0);
  const out = new ArrayBuffer(total);
  const dv = new DataView(out);
  const u8 = new Uint8Array(out);
  dv.setUint32(0, 0x46546c67, true);
  dv.setUint32(4, 2, true);
  dv.setUint32(8, total, true);
  dv.setUint32(12, jsonLen, true);
  dv.setUint32(16, 0x4e4f534a, true);
  u8.fill(0x20, 20, 20 + jsonLen);
  u8.set(jsonBytes, 20);
  if (byteLength) {
    let o = 20 + jsonLen;
    dv.setUint32(o, binLen, true);
    dv.setUint32(o + 4, 0x004e4942, true);
    o += 8;
    for (const c of chunks) {
      u8.set(new Uint8Array(c.buffer, c.byteOffset, c.byteLength), o);
      o += c.byteLength;
    }
  }
  return out;
}
