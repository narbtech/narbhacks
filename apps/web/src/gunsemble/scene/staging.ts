/**
 * The studio explode: how a firearm comes apart when the explode slider
 * moves, like a product video rather than every part sliding out at once.
 *
 *  1. The two halves (upper and lower, slide and frame) split vertically
 *     first, as one move, every part riding with its half.
 *  2. Parts slide out along the bore; forward parts lead, rearward parts
 *     follow.
 *  3. The rest of each part's travel: it lifts, drops or steps aside.
 *
 * The 3D view, the camera fit (part boxes) and the slot markers all place
 * parts with `explodeOffset`, so they always agree.
 *
 * `stageAssembly` also sorts the parts for the studio look (see look.ts):
 * the lower half, which fades to a grey ghost while the upper lifts away,
 * and the shells (a stock, a polymer frame) that turn to glass in the x-ray
 * view because other parts sit inside them.
 */
import type * as THREE from "three";
import type { Vec3 } from "../geometry/kit";
import type { Assembly, PartInstance } from "../types";

interface Stage {
  /** The assembly's split height (mm): its median vertical explode travel. */
  split: number;
  /** In the lower half: fades while the halves split (only if something lifts). */
  lower: boolean;
  /** Encloses another part's centre: turns to glass in the x-ray view. */
  shell: boolean;
}

/** Set once per assembly by `stageAssembly`; a part without one explodes in a straight line. */
const stages = new WeakMap<PartInstance, Stage>();

/** Materials that are never a shell: metal, glass and the lit colours. */
const METAL: ReadonlySet<string> = new Set([
  "steel",
  "steelCheck",
  "steelBright",
  "nickel",
  "stainless",
  "brass",
  "copper",
  "gold",
  "blued",
  "aluminum",
  "parkerized",
  "barrel",
  "glass",
  "lensDark",
  "red",
  "green",
  "amber",
  "white",
  "tritium",
  "shellRed",
]);

/** Cubic ease in and out over 0..1 (clamped). */
export function ease(t: number): number {
  const x = t < 0 ? 0 : t > 1 ? 1 : t;
  return x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2;
}

/**
 * Attach the staging to an assembly's parts and return the assembly. Called
 * where assemblies are made (true-size assembly), once per assembly.
 */
export function stageAssembly(assembly: Assembly): Assembly {
  try {
    if (!assembly?.parts) return assembly;
    // the halves separate by the median lift, so most parts ride with one
    const lifts: number[] = [];
    for (const p of assembly.parts) {
      const y = Math.abs(p.explode?.[1] || 0);
      if (y > 1) lifts.push(y);
    }
    lifts.sort((m, n) => m - n);
    const split = lifts.length ? lifts[Math.floor((lifts.length - 1) / 2)] : 0;
    for (const p of assembly.parts)
      stages.set(p, { split, lower: false, shell: false });
    sortForLook(assembly.parts);
  } catch {
    // staging is a nicety: an assembly it cannot read explodes in straight lines
  }
  return assembly;
}

/** Which parts make up the lower half, and which are shells around other parts. */
function sortForLook(parts: PartInstance[]): void {
  try {
    let anyUp = false;
    for (const p of parts) if ((p.explode?.[1] || 0) > 1) anyUp = true;
    const boxes: (THREE.Box3 | null)[] = [];
    const dominant: (string | null)[] = [];
    for (const q of parts) {
      const v = q.explode ?? [0, 0, 0];
      const y = v[1] || 0;
      const still = !(v[0] || v[1] || v[2]);
      const st = stages.get(q);
      if (st) st.lower = anyUp && (y < -1 || still);
      // the part's box in gun space, and its main material by triangle count
      let b: THREE.Box3 | null = null;
      const share: Record<string, number> = {};
      const at = q.at ?? [0, 0, 0];
      for (const g of q.geo ?? []) {
        if (!g.geo.boundingBox) g.geo.computeBoundingBox();
        const bb = g.geo.boundingBox;
        if (!bb || bb.isEmpty()) continue;
        b = b ? b.union(bb) : bb.clone();
        const s = g.geo.index
          ? g.geo.index.count
          : (g.geo.attributes?.position?.count ?? 1);
        share[g.mat] = (share[g.mat] || 0) + s;
      }
      let dom: string | null = null;
      let most = -1;
      for (const m in share)
        if (share[m] > most) {
          most = share[m];
          dom = m;
        }
      if (b) {
        b.min.x += at[0];
        b.max.x += at[0];
        b.min.y += at[1];
        b.max.y += at[1];
        b.min.z += at[2];
        b.max.z += at[2];
      }
      boxes.push(b);
      dominant.push(dom);
    }
    for (let i = 0; i < parts.length; i++) {
      const P = parts[i];
      const B = boxes[i];
      const st = stages.get(P);
      if (!st) continue;
      st.shell = false;
      if (
        !B ||
        (dominant[i] !== null && METAL.has(dominant[i] as string)) ||
        /barrel/i.test(P.name || "")
      )
        continue;
      const sv =
        (B.max.x - B.min.x) * (B.max.y - B.min.y) * (B.max.z - B.min.z);
      let inside = 0;
      for (let j = 0; j < parts.length; j++) {
        const Q = boxes[j];
        if (j === i || !Q) continue;
        const qv =
          (Q.max.x - Q.min.x) * (Q.max.y - Q.min.y) * (Q.max.z - Q.min.z);
        // a part that big is a neighbour, not something inside
        if (qv > sv * 0.6) continue;
        const cx = (Q.min.x + Q.max.x) / 2;
        const cy = (Q.min.y + Q.max.y) / 2;
        const cz = (Q.min.z + Q.max.z) / 2;
        if (
          cx > B.min.x + 0.5 &&
          cx < B.max.x - 0.5 &&
          cy > B.min.y + 0.5 &&
          cy < B.max.y - 0.5 &&
          cz > B.min.z + 0.5 &&
          cz < B.max.z - 0.5
        )
          inside++;
      }
      st.shell = inside > 0;
    }
  } catch {
    // no dimming or x-ray for an assembly that cannot be read
  }
}

/**
 * Where a part sits at explode `e` relative to its assembled place (mm).
 * `e` runs 0..1, a little over 1 while a freshly fitted part settles in.
 */
export function explodeOffset(p: PartInstance, e: number): Vec3 {
  const v = p.explode ?? [0, 0, 0];
  const x = v[0] || 0;
  const y = v[1] || 0;
  const z = v[2] || 0;
  if (!(e > 0)) return [0, 0, 0];
  const st = stages.get(p);
  if (st === undefined) return [x * e, y * e, z * e];
  const L = st.split;
  const over = e > 1 ? e : 1;
  const t = e > 1 ? 1 : e;
  const y1 = Math.abs(y) <= L ? y : y < 0 ? -L : L;
  const y2 = y - y1;
  // 1: the halves split apart vertically, everything riding with its half
  const s1 = ease(t / 0.36);
  // 2: parts slide out along the bore; forward parts lead, rearward parts follow
  const xd = x > 0 ? 0 : 0.06;
  const xl = 0.36 + 0.14 * Math.min(1, Math.abs(x) / 400);
  const s2 = ease((t - 0.28 - xd) / xl);
  // 3: the rest of each part's travel: lift, drop or step aside
  const s3y = ease((t - 0.6) / 0.4);
  const s3z = ease((t - 0.55) / 0.42);
  return [x * s2 * over, (y1 * s1 + y2 * s3y) * over, z * s3z * over];
}

/**
 * How far a lower-half part is faded at explode `e` (0..1): in while the
 * halves split, out again as the part starts its own move (parts that slide
 * along the bore first, the rest as they drop away).
 */
export function dimAmount(p: PartInstance, e: number): number {
  if (!stages.get(p)?.lower || !(e > 0.001) || e >= 0.999) return 0;
  const v = p.explode ?? [0, 0, 0];
  const ts = Math.abs(v[0] || 0) > 60 ? 0.34 : 0.58;
  const up = ease((e - 0.02) / 0.2);
  const dn = 1 - ease((e - ts) / 0.2);
  return Math.max(0, Math.min(up, dn));
}

/** A shell around other parts: see-through in the x-ray view. */
export function isShell(p: PartInstance): boolean {
  return !!stages.get(p)?.shell;
}
