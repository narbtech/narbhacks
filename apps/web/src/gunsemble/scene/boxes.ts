import * as THREE from "three";
import type { PartInstance } from "../types";
import { explodeOffset } from "./staging";

/** Scene units per millimetre: the models are authored in mm. */
export const S = 0.01;

/* ------------------------------------------------------------------ */
/* geometry helpers                                                    */
/* ------------------------------------------------------------------ */

const tmpMat = new THREE.Matrix4();

/** Bounding box of a part in gun space (mm) with `t` of its (staged) explosion applied. */
export function partBox(
  part: PartInstance,
  t: number,
  out = new THREE.Box3()
): THREE.Box3 {
  out.makeEmpty();
  for (const piece of part.geo) {
    if (!piece.geo.boundingBox) piece.geo.computeBoundingBox();
    out.union(piece.geo.boundingBox as THREE.Box3);
  }
  if (part.roll) {
    tmpMat.makeRotationX((part.roll * Math.PI) / 180);
    out.applyMatrix4(tmpMat);
  }
  const off = explodeOffset(part, t);
  out.translate(
    new THREE.Vector3(
      part.at[0] + off[0],
      part.at[1] + off[1],
      part.at[2] + off[2]
    )
  );
  return out;
}

/** One box per visible part: fitting the camera to these is tighter than to their union. */
export function partBoxes(
  parts: PartInstance[],
  t: number,
  skip?: Record<string, boolean>
): THREE.Box3[] {
  const out: THREE.Box3[] = [];
  for (const p of parts) {
    if (!skip?.[p.key]) out.push(partBox(p, t));
  }
  return out;
}
