import * as THREE from "three";
import { optionLength, slotOption } from "../catalog/factory";
import type { BuildWeight } from "../catalog/weights";
import type { Assembly, Build, PlatformDef } from "../types";
import { partBox } from "./boxes";

export interface BalancePoint {
  /** Balance point ahead of the trigger (negative: behind it), inches. */
  inches: number;
  /** Overall length of the assembled build, inches. */
  oal: number;
  /** Balance point measured from the rear of the build, inches. */
  fromRear: number;
  /** Trigger measured from the rear of the build, inches. */
  trigFromRear: number;
}

/**
 * Balance point from the 3D assembly: each slot part's weight sits at the
 * middle of its box, and whatever the slots do not account for sits at the
 * middle of the parts that are not slots. Model units are millimetres; the
 * barrel's drawn length against its stated length corrects for models
 * sized to a published figure.
 */
export function balancePoint(
  def: PlatformDef,
  build: Build,
  assembly: Assembly | null | undefined,
  wt: BuildWeight
): BalancePoint | null {
  try {
    const parts = assembly?.parts ?? [];
    if (!parts.length) return null;
    const slotW: Record<string, number> = {};
    const slotCount: Record<string, number> = {};
    for (const r of wt.rows) if (r.opt) slotW[r.slot.id] = r.oz;
    for (const p of parts)
      if (p.slot) slotCount[p.slot] = (slotCount[p.slot] || 0) + 1;
    let sumW = 0;
    let sumX = 0;
    let restN = 0;
    let assigned = 0;
    const rest = new THREE.Box3();
    const all = new THREE.Box3();
    let trig: number | null = null;
    let gripX: number | null = null;
    let bar: THREE.Box3 | null = null;
    for (const p of parts) {
      const b = partBox(p, 0, new THREE.Box3());
      if (b.isEmpty()) continue;
      all.union(b);
      const cx = (b.min.x + b.max.x) / 2;
      if (p.slot === "trigger" || (!trig && /trigger/.test(p.key))) trig = cx;
      if (
        (p.slot === "grip" || p.slot === "grips" || /grip/.test(p.key)) &&
        gripX == null
      )
        gripX = cx;
      if (p.slot === "barrel" || p.slot === "barrels") bar = b;
      if (p.slot && slotW[p.slot] != null) {
        const w = slotW[p.slot] / slotCount[p.slot];
        sumW += w;
        sumX += w * cx;
        assigned += w;
      } else if (!p.slot) {
        rest.union(b);
        restN++;
      }
    }
    const remain = Math.max(0, wt.total - assigned);
    if (restN && remain > 0) {
      const rc = (rest.min.x + rest.max.x) / 2;
      sumW += remain;
      sumX += remain * rc;
    }
    if (trig == null) trig = gripX;
    if (!sumW || trig == null) return null;
    const cg = sumX / sumW;
    const barOpt =
      slotOption(def, build, "barrel") || slotOption(def, build, "barrels");
    const bl = optionLength(barOpt);
    let upi = 25.4;
    const barBox = bar as THREE.Box3 | null;
    if (barBox && bl) {
      const bx = barBox.max.x - barBox.min.x;
      if (bx > 0) {
        const c = bx / bl;
        if (c > 5 && c < 60) upi = c;
      }
    }
    const dir = barBox
      ? Math.sign((barBox.min.x + barBox.max.x) / 2 - trig) || 1
      : 1;
    const inches = ((cg - trig) * dir) / upi;
    const oal = (all.max.x - all.min.x) / upi;
    const rear = dir > 0 ? all.min.x : all.max.x;
    return {
      inches,
      oal,
      fromRear: Math.abs(cg - rear) / upi,
      trigFromRear: Math.abs(trig - rear) / upi,
    };
  } catch {
    return null;
  }
}
