import type { Vec3 } from "../geometry/kit";
import type { PartInstance, SlotDef } from "../types";

/** Which face of a part its slot marker hangs off. */
export type AnchorSide = "top" | "bottom" | "front" | "rear" | "right" | "left";

/**
 * Marker positions for a platform's slots: on the chosen face of the part
 * fitted in each slot, or at the given fallback point when the slot is empty.
 * Platforms with awkward shapes can pass exact points in `fixed` instead.
 */
export function slotAnchors(
  slots: SlotDef[],
  parts: PartInstance[],
  opts: {
    sides?: Record<string, AnchorSide>;
    empty?: Record<string, Vec3>;
    fixed?: Record<string, Vec3>;
    /** How far outside the surface the marker floats, in mm. */
    lift?: number;
  } = {}
): Record<string, Vec3> {
  const lift = opts.lift ?? 8;
  const out: Record<string, Vec3> = {};
  for (const slot of slots) {
    const fixed = opts.fixed?.[slot.id];
    if (fixed) {
      out[slot.id] = fixed;
      continue;
    }
    const part = parts.find((p) => p.slot === slot.id);
    if (!part) {
      out[slot.id] = opts.empty?.[slot.id] ?? [0, 0, 0];
      continue;
    }
    let min: Vec3 = [Infinity, Infinity, Infinity];
    let max: Vec3 = [-Infinity, -Infinity, -Infinity];
    for (const piece of part.geo) {
      if (!piece.geo.boundingBox) piece.geo.computeBoundingBox();
      const b = piece.geo.boundingBox;
      if (!b) continue;
      min = [
        Math.min(min[0], b.min.x),
        Math.min(min[1], b.min.y),
        Math.min(min[2], b.min.z),
      ];
      max = [
        Math.max(max[0], b.max.x),
        Math.max(max[1], b.max.y),
        Math.max(max[2], b.max.z),
      ];
    }
    const mid: Vec3 = [
      (min[0] + max[0]) / 2,
      (min[1] + max[1]) / 2,
      (min[2] + max[2]) / 2,
    ];
    const side = opts.sides?.[slot.id] ?? "top";
    let local: Vec3 =
      side === "top"
        ? [mid[0], max[1] + lift, mid[2]]
        : side === "bottom"
          ? [mid[0], min[1] - lift, mid[2]]
          : side === "front"
            ? [max[0] + lift, mid[1], mid[2]]
            : side === "rear"
              ? [min[0] - lift, mid[1], mid[2]]
              : side === "right"
                ? [mid[0], mid[1], max[2] + lift]
                : [mid[0], mid[1], min[2] - lift];
    if (part.roll) {
      // parts on side and bottom rails are modelled upright and rolled about the bore
      const a = (part.roll * Math.PI) / 180;
      const [x, y, z] = local;
      local = [
        x,
        y * Math.cos(a) - z * Math.sin(a),
        y * Math.sin(a) + z * Math.cos(a),
      ];
    }
    out[slot.id] = [
      local[0] + part.at[0],
      local[1] + part.at[1],
      local[2] + part.at[2],
    ];
  }
  return out;
}
