"use client";

/**
 * Camera: orbit, zoom and pan by mouse, touch or the on-screen controls, the
 * preset views, and keeping the model framed as it changes.
 */
import { CameraControls } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { useStore, type ViewName } from "../state/store";
import type { PartInstance } from "../types";
import { partBox, partBoxes, S } from "./boxes";
import { bridge } from "./bridge";

/* ------------------------------------------------------------------ */
/* camera                                                              */
/* ------------------------------------------------------------------ */

const VIEWS: Record<ViewName, { azimuth: number; polar: number }> = {
  hero: { azimuth: 32, polar: 74 },
  right: { azimuth: 0, polar: 90 },
  left: { azimuth: 180, polar: 90 },
  top: { azimuth: 0, polar: 2 },
  front: { azimuth: 78, polar: 82 },
  shooter: { azimuth: -86, polar: 78 },
};

export function Rig({
  parts,
  origin,
}: {
  parts: PartInstance[];
  origin: THREE.Vector3;
}) {
  const controls = useRef<CameraControls>(null);
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const size = useThree((s) => s.size);
  const explode = useStore((s) => s.explode);
  const view = useStore((s) => s.view);
  const focus = useStore((s) => s.focus);
  const hidden = useStore((s) => s.hidden);
  const platform = useStore((s) => s.def?.id);
  const first = useRef(true);

  /** Move the camera so these gun-space boxes fill the view from the given direction. */
  const frame = (
    boxesMm: THREE.Box3[],
    smooth: boolean,
    angles?: { azimuth: number; polar: number },
    margin = 0.07
  ) => {
    const c = controls.current;
    if (!c || !boxesMm.length) return;
    const boxes = boxesMm.map((b) => {
      const box = b.clone();
      box.min.sub(origin).multiplyScalar(S);
      box.max.sub(origin).multiplyScalar(S);
      return box;
    });
    const all = new THREE.Box3();
    for (const b of boxes) all.union(b);
    const centre = all.getCenter(new THREE.Vector3());

    c.normalizeRotations();
    let theta = c.azimuthAngle;
    let phi = c.polarAngle;
    if (angles) {
      const want = THREE.MathUtils.degToRad(angles.azimuth);
      theta = want + Math.round((theta - want) / (Math.PI * 2)) * Math.PI * 2;
      phi = THREE.MathUtils.degToRad(angles.polar);
    }
    const dir = new THREE.Vector3(
      Math.sin(phi) * Math.sin(theta),
      Math.cos(phi),
      Math.sin(phi) * Math.cos(theta)
    );
    const right = new THREE.Vector3(Math.cos(theta), 0, -Math.sin(theta));
    const up = new THREE.Vector3().crossVectors(dir, right);
    // keep the model clear of the caption (top) and the dock (bottom)
    const padTop = 84;
    const padBottom = 108;
    const freeV = Math.max(
      0.35,
      1 - (padTop + padBottom) / Math.max(size.height, 1)
    );
    const tanFull = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
    const tanV = tanFull * freeV * (1 - margin);
    const tanH =
      tanFull * (size.width / Math.max(size.height, 1)) * (1 - margin);
    let dist = 0.5;
    const v = new THREE.Vector3();
    for (const box of boxes) {
      for (let i = 0; i < 8; i++) {
        v.set(
          i & 1 ? box.max.x : box.min.x,
          i & 2 ? box.max.y : box.min.y,
          i & 4 ? box.max.z : box.min.z
        ).sub(centre);
        const depth = v.dot(dir);
        dist = Math.max(
          dist,
          depth + Math.abs(v.dot(right)) / tanH,
          depth + Math.abs(v.dot(up)) / tanV
        );
      }
    }
    // aim slightly off-centre so the model sits in the middle of the free area
    const shift =
      (((padTop - padBottom) / 2) * (2 * dist * tanFull)) /
      Math.max(size.height, 1);
    centre.addScaledVector(up, shift);
    c.setTarget(centre.x, centre.y, centre.z, smooth);
    c.dollyTo(dist, smooth);
    if (angles) c.rotateTo(theta, phi, smooth);
  };

  const heroFor = (): { azimuth: number; polar: number } =>
    // a long gun in a tall viewport reads better turned further towards the camera
    size.width / size.height < 0.85 ? { azimuth: 52, polar: 72 } : VIEWS.hero;

  // preset buttons and platform switches
  // biome-ignore lint/correctness/useExhaustiveDependencies: fires on request, reads latest state
  useEffect(() => {
    const t = useStore.getState().explode;
    const smooth = !first.current;
    first.current = false;
    if (view.name === "shooter") {
      // sight picture: get in close behind whatever the shooter aims through
      const aiming = parts.filter(
        (p) => !hidden[p.key] && /optic|sight|magnifier/.test(p.key)
      );
      if (aiming.length) {
        frame(
          aiming.map((p) => partBox(p, t)),
          smooth,
          { azimuth: -90, polar: 86.5 },
          0.36
        );
        return;
      }
    }
    const angles = view.name === "hero" ? heroFor() : VIEWS[view.name];
    frame(partBoxes(parts, t, hidden), smooth, angles);
  }, [view, platform]);

  // keep everything in frame as the model explodes or the viewport changes
  // biome-ignore lint/correctness/useExhaustiveDependencies: tracks explode and size only
  useEffect(() => {
    if (first.current) return;
    frame(partBoxes(parts, explode, hidden), true);
  }, [explode, size.width, size.height]);

  // a part swap that changes the gun's overall size (a longer barrel, an optic
  // on a small pistol) pulls the camera back out; small changes leave a
  // zoomed-in view alone
  const framed = useRef<{ w: number; h: number } | null>(null);
  // biome-ignore lint/correctness/useExhaustiveDependencies: tracks the assembled parts only
  useEffect(() => {
    const all = new THREE.Box3();
    for (const b of partBoxes(parts, 0, hidden)) all.union(b);
    if (all.isEmpty()) return;
    const w = all.max.x - all.min.x;
    const h = all.max.y - all.min.y;
    const was = framed.current;
    framed.current = { w, h };
    if (!was || first.current) return;
    const grewOrShrank =
      Math.abs(w - was.w) / was.w > 0.05 || Math.abs(h - was.h) / was.h > 0.22;
    if (grewOrShrank)
      frame(partBoxes(parts, useStore.getState().explode, hidden), true);
  }, [parts]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: fires on request
  useEffect(() => {
    if (!focus) return;
    const part = parts.find((p) => p.key === focus.key);
    if (!part) return;
    const box = partBox(part, useStore.getState().explode);
    // do not dive inside tiny parts
    const pad = Math.max(0, 55 - box.getSize(new THREE.Vector3()).length() / 2);
    box.expandByScalar(pad);
    frame([box], true, undefined, 0.24);
  }, [focus]);

  useEffect(() => {
    bridge.zoomBy = (factor) => {
      const c = controls.current;
      if (c) c.dollyTo(c.distance * factor, true);
    };
    return () => {
      bridge.zoomBy = () => {};
    };
  }, []);

  useFrame((_, dt) => {
    const c = controls.current;
    if (c && useStore.getState().spin && !c.currentAction) {
      c.azimuthAngle += dt * 0.28;
    }
  });

  return (
    <CameraControls
      ref={controls}
      makeDefault
      minDistance={0.6}
      maxDistance={60}
      minPolarAngle={0.02}
      maxPolarAngle={Math.PI - 0.02}
      smoothTime={0.28}
      draggingSmoothTime={0.09}
      dollySpeed={0.8}
      truckSpeed={1.6}
    />
  );
}
