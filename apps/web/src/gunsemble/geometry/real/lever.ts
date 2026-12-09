/**
 * Lever-action receiver, rear of the top: the solid top rolls over the
 * hammer in a convex 18 mm radius and meets the upper tang with a small
 * fillet (Marlin / Henry pattern) instead of a steep 6 mm chamfer and a flat.
 */

/** Side-outline points from the top flat (height `top`) down to the tang, for a frame shifted by dx. */
export function topRoll(top: number, dx: number): [number, number, number][] {
  const R = 18;
  const cx = -178 + dx;
  const cy = top - R;
  const s1 = Math.min(1, (8.6 - cy) / R);
  const t1 = Math.PI - Math.asin(s1);
  const pts: [number, number, number][] = [];
  for (let k = 0; k <= 10; k++) {
    const t = Math.PI / 2 + ((t1 - Math.PI / 2) * k) / 10;
    pts.push([cx + R * Math.cos(t), cy + R * Math.sin(t), 0]);
  }
  pts[pts.length - 1][2] = 3;
  return pts;
}
