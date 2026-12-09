/**
 * Part callouts laid out like a studio breakdown video: a ring on the part,
 * a thin leader and an uppercase name. Once the firearm is fully apart the
 * key parts (receivers, barrel, bolt carrier, magazine...) get one each
 * without asking; part labels and the selected part use the same layout.
 *
 * Every frame each label tries eight directions at three leader lengths and
 * takes the place that hides the least of the firearm and collides with
 * nothing, keeping last frame's choice unless a clearly better one opens up.
 * Leaders and rings are drawn on one canvas behind the labels.
 */
import * as THREE from "three";
import { keepAwake } from "../../scene/awake";
import type { Anchor } from "../../scene/bridge";
import type { ConfiguratorState } from "../../state/store";
import type { PartInstance } from "../../types";

type Rect = [number, number, number, number];

/** Directions tried around the ring, best first: up, the upper diagonals, down, the lower diagonals, sideways. */
const DIAG = Math.SQRT1_2;
const DIRS: [number, number][] = [
  [0, -1],
  [DIAG, -DIAG],
  [-DIAG, -DIAG],
  [0, 1],
  [DIAG, DIAG],
  [-DIAG, DIAG],
  [1, 0],
  [-1, 0],
];
/** Leader lengths tried, shortest first (px). */
const LENS = [24, 42, 64];
const TAG_H = 22;

/** Names of the parts that get a callout of their own, in order of priority. */
const KEY_NAMES = [
  /^(upper receiver|slide|receiver)$/i,
  /^(lower receiver|frame)$/i,
  /^barrel$/i,
  /^bolt carrier( group)?$|^bolt carrier and gas piston$|^bolt$/i,
  /^(handguard|forend|fore-end|lower handguard)$/i,
  /^magazine$/i,
  /^(stock|buttstock)$/i,
  /^(charging handle|cylinder|recoil spring assembly|striker assembly)$/i,
  /^(muzzle device|suppressor|compensator)$/i,
  /^trigger$/i,
];

const keySets = new WeakMap<
  PartInstance[],
  { max: number; keys: Set<string> }
>();

/** The parts that get a callout on their own once the firearm is fully apart: the big, recognisable ones. */
function keyParts(parts: PartInstance[], max: number): Set<string> {
  const hit = keySets.get(parts);
  if (hit && hit.max === max) return hit.keys;
  const keys = new Set<string>();
  for (const re of KEY_NAMES) {
    if (keys.size >= max) break;
    for (const p of parts)
      if (re.test(p.name) && !keys.has(p.key)) {
        keys.add(p.key);
        break;
      }
  }
  keySets.set(parts, { max, keys });
  return keys;
}

/** The union of a part's own boxes, in its own frame; null if it has no geometry. */
function localBox(p: PartInstance): THREE.Box3 | null {
  let b: THREE.Box3 | null = null;
  for (const g of p.geo ?? []) {
    if (!g.geo.boundingBox) g.geo.computeBoundingBox();
    const bb = g.geo.boundingBox;
    if (bb && !bb.isEmpty()) b = b ? b.union(bb) : bb.clone();
  }
  return b;
}

const ringPoints = new WeakMap<PartInstance, [number, number, number] | null>();

/**
 * Where a part's ring sits: on the part itself, at the corner of its outline
 * nearest the middle of its box (a little above centre), so the ring lands
 * on metal rather than in the air above a stock or lug. Corners are visited
 * in the order they were built: welding keeps that order, and the viewer's
 * hover trees are built indirect so they never reorder it.
 */
function ringPoint(p: PartInstance): [number, number, number] | null {
  const known = ringPoints.get(p);
  if (known !== undefined) return known;
  let pt: [number, number, number] | null = null;
  const b = localBox(p);
  if (b) {
    const cx = (b.min.x + b.max.x) / 2;
    const cy = b.min.y + (b.max.y - b.min.y) * 0.6;
    const cz = (b.min.z + b.max.z) / 2;
    let best = 1e18;
    for (const g of p.geo ?? []) {
      if (g.mat === "glass") continue;
      const pos = g.geo.attributes?.position;
      if (!pos) continue;
      const index = g.geo.index;
      const n = index ? index.count : pos.count;
      const step = Math.max(1, Math.floor(n / 6000));
      for (let i = 0; i < n; i += step) {
        const vi = index ? index.getX(i) : i;
        const x = pos.getX(vi);
        const y = pos.getY(vi);
        const d = (x - cx) * (x - cx) + (y - cy) * (y - cy);
        if (d < best) {
          best = d;
          pt = [x, y, cz];
        }
      }
    }
  }
  ringPoints.set(p, pt);
  return pt;
}

const partBoxes = new WeakMap<PartInstance, THREE.Box3>();
const corner = new THREE.Vector3();

/** Screen rectangle of a part's box, from its eight corners; null if any is behind the camera. */
function screenRect(
  p: PartInstance,
  anchor: Anchor,
  cam: THREE.Camera,
  W: number,
  H: number
): Rect | null {
  let b = partBoxes.get(p) ?? null;
  if (!b) {
    b = localBox(p);
    if (!b) return null;
    partBoxes.set(p, b);
  }
  let x0 = 1e9;
  let y0 = 1e9;
  let x1 = -1e9;
  let y1 = -1e9;
  for (let i = 0; i < 8; i++) {
    corner.set(
      i & 1 ? b.max.x : b.min.x,
      i & 2 ? b.max.y : b.min.y,
      i & 4 ? b.max.z : b.min.z
    );
    anchor.group.localToWorld(corner).project(cam);
    if (corner.z > 1) return null;
    const sx = (corner.x * 0.5 + 0.5) * W;
    const sy = (-corner.y * 0.5 + 0.5) * H;
    if (sx < x0) x0 = sx;
    if (sx > x1) x1 = sx;
    if (sy < y0) y0 = sy;
    if (sy > y1) y1 = sy;
  }
  return [x0, y0, x1, y1];
}

function rectsHit(a: Rect, b: number[], pad: number): boolean {
  return (
    a[0] < b[2] + pad &&
    a[2] > b[0] - pad &&
    a[1] < b[3] + pad &&
    a[3] > b[1] - pad
  );
}

/** Does the segment cross the rectangle? (Liang-Barsky) */
function segmentHits(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  r: number[]
): boolean {
  let t0 = 0;
  let t1 = 1;
  const dx = x1 - x0;
  const dy = y1 - y0;
  const p = [-dx, dx, -dy, dy];
  const q = [x0 - r[0], r[2] - x0, y0 - r[1], r[3] - y0];
  for (let i = 0; i < 4; i++) {
    if (p[i] === 0) {
      if (q[i] < 0) return false;
      continue;
    }
    const t = q[i] / p[i];
    if (p[i] < 0) {
      if (t > t1) return false;
      if (t > t0) t0 = t;
    } else {
      if (t < t0) return false;
      if (t < t1) t1 = t;
    }
  }
  return true;
}

function overlap(a: Rect, b: Rect): number {
  const w = Math.min(a[2], b[2]) - Math.max(a[0], b[0]);
  const h = Math.min(a[3], b[3]) - Math.max(a[1], b[1]);
  return w > 0 && h > 0 ? w * h : 0;
}

/** Last frame's choice per label (candidate index) and when it started to fade in. */
const placedBefore = new Map<string, { c: number; t0: number }>();
const scratch = new THREE.Vector3();

export interface CalloutFrame {
  st: ConfiguratorState;
  parts: PartInstance[];
  /** Part keys, biggest first. */
  order: string[];
  tags: Map<string, HTMLElement>;
  anchors: Map<string, Anchor>;
  cam: THREE.Camera;
  W: number;
  H: number;
  /** Screen rectangles of the interface laid over the stage, which labels keep off. */
  clear: number[][];
  /** Width of a label as last measured. */
  widthOf(el: HTMLElement): number;
  hide(el: HTMLElement): void;
  /** The leader canvas, or null if it is not mounted. */
  canvas: HTMLCanvasElement | null;
}

function leaderContext(
  cv: HTMLCanvasElement | null,
  W: number,
  H: number
): CanvasRenderingContext2D | null {
  if (!cv) return null;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const cw = Math.round(W * dpr);
  const ch = Math.round(H * dpr);
  if (cv.width !== cw || cv.height !== ch) {
    cv.width = cw;
    cv.height = ch;
    cv.style.width = `${W}px`;
    cv.style.height = `${H}px`;
  }
  const ctx = cv.getContext("2d");
  if (!ctx) return null;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, W, H);
  return ctx;
}

/** The keys with the selected one moved to the front. */
function selectedFirst(keys: string[], selected: string | null): string[] {
  const out = keys.slice();
  const at = selected ? out.indexOf(selected) : -1;
  if (selected && at > 0) {
    out.splice(at, 1);
    out.unshift(selected);
  }
  return out;
}

/** Lay out and draw every callout for this frame. */
export function placeCallouts(f: CalloutFrame): void {
  const { st, W, H, anchors, cam } = f;
  const now = performance.now();
  const auto =
    st.explode >= 0.97 &&
    st.status === "ready" &&
    !st.preview &&
    !st.explodePlaying;
  const keys = auto ? keyParts(f.parts, W < 640 ? 5 : 8) : null;
  const byKey = new Map<string, PartInstance>();
  for (const p of f.parts) byKey.set(p.key, p);
  // the selected part first, then the key parts, then the rest by size
  const bySize = selectedFirst(f.order, st.selected);
  const order = bySize.slice();
  if (keys) order.sort((a, b) => (keys.has(b) ? 1 : 0) - (keys.has(a) ? 1 : 0));
  const ranked = selectedFirst(order, st.selected);
  const want: string[] = [];
  for (const key of ranked) {
    const el = f.tags.get(key);
    if (!el) continue;
    const show =
      anchors.has(key) &&
      (st.labels || st.selected === key || !!keys?.has(key)) &&
      !st.hidden[key] &&
      !(st.isolate && st.selected !== null && st.selected !== key);
    if (!show) {
      f.hide(el);
      placedBefore.delete(key);
      continue;
    }
    want.push(key);
  }
  const ctx = leaderContext(f.canvas, W, H);
  if (!want.length) return;

  // what the labels keep off: every visible part's screen box
  const partRects: Rect[] = [];
  for (const pk of bySize) {
    if (st.hidden[pk]) continue;
    const pa = anchors.get(pk);
    const pp = byKey.get(pk);
    if (!pa || !pp) continue;
    const r = screenRect(pp, pa, cam, W, H);
    if (r) partRects.push(r);
  }
  // where each ring lands on screen
  const rings: ([number, number] | null)[] = [];
  for (const key of want) {
    const a = anchors.get(key) as Anchor;
    const part = byKey.get(key);
    const pt = part ? ringPoint(part) : null;
    if (pt) scratch.set(pt[0], pt[1], pt[2]);
    else scratch.copy(a.local);
    a.group.localToWorld(scratch).project(cam);
    if (scratch.z > 1) {
      rings.push(null);
      continue;
    }
    rings.push([(scratch.x * 0.5 + 0.5) * W, (-scratch.y * 0.5 + 0.5) * H]);
  }

  const placed: Rect[] = [];
  const drawn: {
    ax: number;
    ay: number;
    ex: number;
    ey: number;
    a: number;
    sel: boolean;
  }[] = [];
  let fresh = 0;
  let busy = false;
  for (let wi = 0; wi < want.length; wi++) {
    const key = want[wi];
    const el = f.tags.get(key) as HTMLElement;
    const ring = rings[wi];
    if (!ring) {
      f.hide(el);
      placedBefore.delete(key);
      continue;
    }
    const [ax, ay] = ring;
    const tw = f.widthOf(el);
    const th = TAG_H;
    const prev = placedBefore.get(key);
    const sel = st.selected === key;
    let best: { c: number; R: Rect; ex: number; ey: number } | null = null;
    let bestScore = 1e9;
    for (let li = 0; li < LENS.length; li++) {
      for (let di = 0; di < DIRS.length; di++) {
        const [dx, dy] = DIRS[di];
        const len = LENS[li];
        const ex = ax + dx * len;
        const ey = ay + dy * len;
        const x0 = dx > 0.1 ? ex + 3 : dx < -0.1 ? ex - 3 - tw : ex - tw / 2;
        const y0 = dy < -0.1 ? ey - th + 3 : dy > 0.1 ? ey - 3 : ey - th / 2;
        const R: Rect = [x0, y0, x0 + tw, y0 + th];
        if (R[0] < 4 || R[1] < 4 || R[2] > W - 4 || R[3] > H - 4) continue;
        if (placed.some((q) => rectsHit(R, q, 4))) continue;
        if (f.clear.some((q) => rectsHit(R, q, 2))) continue;
        if (placed.some((q) => segmentHits(ax, ay, ex, ey, q))) continue;
        // prefer short leaders and the first directions, and keep off the firearm
        let score = li * 0.07 + di * 0.035;
        let cover = 0;
        for (const q of partRects) cover += overlap(R, q);
        score += Math.min(2, cover / (tw * th)) * 0.9;
        for (const q of partRects)
          if (
            segmentHits(ax + dx * 7, ay + dy * 7, ex, ey, q) &&
            !(ax > q[0] && ax < q[2] && ay > q[1] && ay < q[3])
          )
            score += 0.12;
        // and off the other rings
        for (const rr of rings)
          if (
            rr &&
            rr !== ring &&
            rr[0] > R[0] - 6 &&
            rr[0] < R[2] + 6 &&
            rr[1] > R[1] - 6 &&
            rr[1] < R[3] + 6
          )
            score += 0.6;
        if (prev && prev.c === li * 8 + di) score -= 0.15;
        if (score < bestScore) {
          bestScore = score;
          best = { c: li * 8 + di, R, ex, ey };
        }
      }
    }
    if (!best && sel) {
      // the selected part always gets its label: straight up if nothing fits
      best = {
        c: 0,
        R: [ax - tw / 2, ay - 24 - th + 3, ax + tw / 2, ay - 24 + 3],
        ex: ax,
        ey: ay - 24,
      };
    }
    if (!best) {
      f.hide(el);
      placedBefore.delete(key);
      continue;
    }
    // a key part that pops up on its own fades in a little after the one before it
    const t0 = prev
      ? prev.t0
      : now + (keys?.has(key) && !st.labels ? fresh++ * 70 : 0);
    const a = Math.max(0, Math.min(1, (now - t0) / 220));
    if (a < 1) busy = true;
    placedBefore.set(key, { c: best.c, t0 });
    placed.push(best.R);
    el.style.visibility = a > 0 ? "visible" : "hidden";
    el.style.opacity = String(a);
    el.style.transform = `translate(${Math.round(best.R[0])}px, ${Math.round(best.R[1] + (1 - a) * 5)}px)`;
    drawn.push({ ax, ay, ex: best.ex, ey: best.ey, a, sel });
  }

  if (ctx) {
    for (const d of drawn) {
      if (d.a <= 0) continue;
      const ux = d.ex - d.ax;
      const uy = d.ey - d.ay;
      const ul = Math.hypot(ux, uy) || 1;
      // the leader, from just outside the ring to the label
      ctx.lineWidth = 1;
      ctx.strokeStyle = d.sel
        ? `rgba(242,163,58,${0.9 * d.a})`
        : `rgba(236,235,231,${0.62 * d.a})`;
      ctx.beginPath();
      ctx.moveTo(d.ax + (ux / ul) * 6, d.ay + (uy / ul) * 6);
      ctx.lineTo(d.ex, d.ey);
      ctx.stroke();
      // the amber ring on the part, with a dark halo so it reads on bright metal
      ctx.beginPath();
      ctx.arc(d.ax, d.ay, 4.6, 0, Math.PI * 2);
      ctx.lineWidth = 3.2;
      ctx.strokeStyle = `rgba(0,0,0,${0.45 * d.a})`;
      ctx.stroke();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = `rgba(242,163,58,${d.a})`;
      ctx.stroke();
      if (d.sel) {
        ctx.fillStyle = `rgba(242,163,58,${d.a})`;
        ctx.beginPath();
        ctx.arc(d.ax, d.ay, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  // labels still fading in need frames
  if (busy) keepAwake();
}
