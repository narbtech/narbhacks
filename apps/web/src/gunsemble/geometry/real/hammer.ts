/**
 * Hammer-fired pistol trigger guard. The plain guard is a round 6 mm tube,
 * which reads as bent wire. Service DA/SA pistols (P226 / CZ 75 / 92
 * pattern) have a flat band guard, about 6 mm deep and 10 mm wide, that
 * flows into the dust cover with a fillet. Same centreline as the plain
 * guard, so the trigger, the checkered front of the competition frame and
 * the explode all stay where they were.
 */

import { HF } from "../hammer";
import { THREE } from "../kit";
import { sdfGeo, strapShape } from "./core";
import * as S from "./sdf";

export function realGuard(steel: boolean): THREE.BufferGeometry {
  const e = HF.GUARD_FRONT;
  const r = steel
    ? [
        [e - 2.6, -28],
        [e - 1, -40],
        [e + 0.2, -52],
        [e + 0.4, -59],
        [e - 1.6, -62.6],
        [e - 8, -63.6],
        [92, -63.8],
        [72, -63.6],
        [58, -63],
        [49.5, -62.4],
      ]
    : [
        [e - 2.6, -28],
        [e - 1.8, -38],
        [e - 2, -48],
        [e - 4.4, -56.4],
        [e - 10.5, -61.6],
        [96, -63],
        [80, -63.2],
        [66, -63],
        [56, -62.6],
        [49.5, -62.2],
      ];
  const cur = new THREE.CatmullRomCurve3(
    r.map((p) => new THREE.Vector3(p[0], p[1], 0)),
    false,
    "centripetal"
  );
  const pts: number[][] = [];
  for (let k = 0; k <= 64; k++) {
    const p = cur.getPoint(k / 64);
    pts.push([p.x, p.y]);
  }
  const ext = (a: number[], b: number[], d: number) => {
    const dx = a[0] - b[0];
    const dy = a[1] - b[1];
    const L = Math.hypot(dx, dy) || 1;
    return [a[0] + (dx / L) * d, a[1] + (dy / L) * d];
  };
  pts.unshift(ext(pts[0], pts[1], 3.5));
  pts.push(ext(pts[pts.length - 1], pts[pts.length - 2], 3));
  const guard = strapShape(pts, steel ? 3.1 : 2.9, steel ? 5.4 : 5.1, 2.1, 0.2);
  // fillet into the underside of the dust cover: blend with a block kept
  // just inside the frame's surface
  const seat = S.box(e - 16, e + 6, -29.2, -21, -7.4, 7.4, 1);
  let s = S.blend(4.5, guard, seat);
  // keep the block itself out of the mesh: clip to below the frame's underside
  s = S.inter(s, S.plane(0, 1, 0, -28.6), 0);
  return sdfGeo(s, 0.42);
}
