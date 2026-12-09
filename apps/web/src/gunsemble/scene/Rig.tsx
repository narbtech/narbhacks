"use client";

/**
 * Camera: orbit, zoom and pan by mouse, touch or the on-screen controls, the
 * preset views, and keeping the model framed as it changes.
 *
 * Input, deliberately:
 *  - mouse: left-drag orbits, right-drag pans, the wheel zooms towards the
 *    pointer; double-click zooms to the part under it, again to fit all.
 *  - touch: one finger orbits; two fingers pinch to zoom about the pinch point
 *    and drag to pan, in the same gesture; double tap zooms to the tapped part
 *    and double tap again fits the whole firearm.
 *  - the target is kept inside the model's bounds and the distance between a
 *    close look and a little more than the full view, so the gun can neither
 *    be lost off screen nor flown through.
 */
import { CameraControls } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { useStore, type ViewName } from "../state/store";
import type { PartInstance } from "../types";
import { keepAwake } from "./awake";
import { partBox, partBoxes, S } from "./boxes";
import { bridge } from "./bridge";

const VIEWS: Record<ViewName, { azimuth: number; polar: number }> = {
  hero: { azimuth: 13, polar: 83 },
  right: { azimuth: 0, polar: 90 },
  left: { azimuth: 180, polar: 90 },
  top: { azimuth: 0, polar: 2 },
  front: { azimuth: 78, polar: 82 },
  shooter: { azimuth: -86, polar: 78 },
};

/** Two taps closer than this (ms, px) are a double tap. */
const DOUBLE_MS = 320;
const DOUBLE_PX = 30;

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
  const gl = useThree((s) => s.gl);
  const explode = useStore((s) => s.explode);
  const view = useStore((s) => s.view);
  const focus = useStore((s) => s.focus);
  const hidden = useStore((s) => s.hidden);
  const platform = useStore((s) => s.def?.id);
  const first = useRef(true);
  /** Distance of the last whole-firearm fit: the reference for the zoom limits. */
  const fitDistance = useRef(0);
  /** True after a double tap zoomed in on a part; the next one fits all. */
  const zoomedIn = useRef(false);
  /** The part last zoomed to, so a re-frame (a sheet opening) keeps looking at it. */
  const focusedKey = useRef<string | null>(null);
  const latest = useRef({ parts, hidden, origin });
  latest.current = { parts, hidden, origin };

  /** Gun-space (mm) box to scene units. */
  const toScene = (b: THREE.Box3) => {
    const box = b.clone();
    box.min.sub(latest.current.origin).multiplyScalar(S);
    box.max.sub(latest.current.origin).multiplyScalar(S);
    return box;
  };

  /** Move the camera so these gun-space boxes fill the free area from the given direction. */
  const frame = (
    boxesMm: THREE.Box3[],
    smooth: boolean,
    angles?: { azimuth: number; polar: number },
    margin = 0.13
  ): number | null => {
    const c = controls.current;
    if (!c || !boxesMm.length) return null;
    const boxes = boxesMm.map(toScene);
    const all = new THREE.Box3();
    for (const b of boxes) all.union(b);
    const centre = all.getCenter(new THREE.Vector3());

    c.normalizeRotations();
    // start from where the camera is heading, not where it is part-way through a move
    const end = c.getSpherical(new THREE.Spherical(), true);
    let theta = end.theta;
    let phi = end.phi;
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
    // keep the model in the part of the viewport no interface covers
    const { top, bottom, left, right: rightInset } = bridge.insets;
    const W = Math.max(size.width, 1);
    const H = Math.max(size.height, 1);
    const freeV = Math.max(0.3, 1 - (top + bottom) / H);
    const freeH = Math.max(0.3, 1 - (left + rightInset) / W);
    const tanFull = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
    const tanV = tanFull * freeV * (1 - margin);
    const tanH = tanFull * (W / H) * freeH * (1 - margin);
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
    // aim off-centre so the model sits in the middle of the free area
    const unitsPerPx = (2 * dist * tanFull) / H;
    centre.addScaledVector(up, ((top - bottom) / 2) * unitsPerPx);
    centre.addScaledVector(right, ((rightInset - left) / 2) * unitsPerPx);
    c.setTarget(centre.x, centre.y, centre.z, smooth);
    c.dollyTo(dist, smooth);
    // always, so a re-fit never leaves the camera drifting towards a stale angle
    c.rotateTo(theta, phi, smooth);
    return dist;
  };

  /** Fit every visible part, set the zoom limits from that fit, and bound panning to the model. */
  const fitAll = (
    smooth: boolean,
    angles?: { azimuth: number; polar: number }
  ) => {
    const c = controls.current;
    if (!c) return;
    const t = useStore.getState().explode;
    const boxes = partBoxes(latest.current.parts, t, latest.current.hidden);
    // limits first, or a tighter old limit would clamp the move
    c.minDistance = 0.05;
    c.maxDistance = 1e4;
    const dist = frame(boxes, smooth, angles);
    if (!dist) return;
    fitDistance.current = dist;
    c.minDistance = THREE.MathUtils.clamp(dist * 0.07, 0.35, 4);
    c.maxDistance = dist * 2.2;
    const all = new THREE.Box3();
    for (const b of boxes) all.union(toScene(b));
    if (!all.isEmpty()) {
      const pad = all.getSize(new THREE.Vector3()).multiplyScalar(0.15);
      c.setBoundary(all.clone().expandByVector(pad));
    }
    zoomedIn.current = false;
    focusedKey.current = null;
  };

  const heroFor = (): { azimuth: number; polar: number } =>
    // a long gun in a tall viewport reads better turned further towards the camera
    size.width / size.height < 0.85 ? { azimuth: 15, polar: 82 } : VIEWS.hero;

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
        const c = controls.current;
        if (c) c.minDistance = 0.05;
        frame(
          aiming.map((p) => partBox(p, t)),
          smooth,
          { azimuth: -90, polar: 86.5 },
          0.36
        );
        return;
      }
    }
    fitAll(smooth, view.name === "hero" ? heroFor() : VIEWS[view.name]);
  }, [view, platform]);

  // keep everything in frame as the model explodes or the viewport changes
  // biome-ignore lint/correctness/useExhaustiveDependencies: tracks explode and size only
  useEffect(() => {
    if (first.current) return;
    if (zoomedIn.current && focusedKey.current && framePart(focusedKey.current))
      return;
    fitAll(true);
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
    if (grewOrShrank) fitAll(true);
  }, [parts]);

  /** Frame one part closely. */
  const framePart = (key: string): boolean => {
    const part = latest.current.parts.find((p) => p.key === key);
    if (!part) return false;
    const box = partBox(part, useStore.getState().explode);
    // do not dive inside tiny parts
    const pad = Math.max(0, 55 - box.getSize(new THREE.Vector3()).length() / 2);
    box.expandByScalar(pad);
    frame([box], true, undefined, 0.24);
    zoomedIn.current = true;
    focusedKey.current = key;
    return true;
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: fires on request
  useEffect(() => {
    if (focus) framePart(focus.key);
  }, [focus]);

  // on-screen controls and the interface's covered area
  // biome-ignore lint/correctness/useExhaustiveDependencies: installs once; reads refs
  useEffect(() => {
    bridge.zoomBy = (factor) => {
      const c = controls.current;
      if (!c) return;
      keepAwake();
      c.dollyTo(
        THREE.MathUtils.clamp(
          c.distance * factor,
          c.minDistance,
          c.maxDistance
        ),
        true
      );
    };
    bridge.fit = () => {
      keepAwake();
      fitAll(true);
    };
    bridge.orbit = (az, polar) => {
      keepAwake();
      controls.current?.rotate(
        THREE.MathUtils.degToRad(az),
        THREE.MathUtils.degToRad(polar),
        true
      );
    };
    bridge.distance = () => controls.current?.distance ?? null;
    bridge.onInsets = () => {
      if (first.current) return;
      // keep a close look at a part when a sheet opens; otherwise fit the firearm
      if (
        zoomedIn.current &&
        focusedKey.current &&
        framePart(focusedKey.current)
      )
        return;
      fitAll(true);
    };
    return () => {
      bridge.zoomBy = () => {};
      bridge.fit = () => {};
      bridge.orbit = () => {};
      bridge.distance = () => null;
      bridge.onInsets = null;
    };
  }, []);

  // double tap / double click: zoom to the part, then back out to the whole firearm
  // biome-ignore lint/correctness/useExhaustiveDependencies: installs per canvas; reads refs
  useEffect(() => {
    const el = gl.domElement;
    let last: { t: number; x: number; y: number } | null = null;
    let down: { x: number; y: number; n: number } | null = null;
    let touches = 0;
    const toggle = () => {
      // the first tap of the pair has already selected (or cleared) the part
      window.setTimeout(() => {
        const sel = useStore.getState().selected;
        if (!zoomedIn.current && sel) useStore.getState().focusOn(sel);
        else fitAll(true);
      }, 0);
    };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "touch") touches += 1;
      down = { x: e.clientX, y: e.clientY, n: touches };
    };
    const onUp = (e: PointerEvent) => {
      if (e.pointerType === "touch") touches = Math.max(0, touches - 1);
      if (e.pointerType !== "touch" || !down || down.n > 1) {
        down = null;
        return;
      }
      const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
      down = null;
      if (moved > 10) return;
      const now = performance.now();
      if (
        last &&
        now - last.t < DOUBLE_MS &&
        Math.hypot(e.clientX - last.x, e.clientY - last.y) < DOUBLE_PX
      ) {
        last = null;
        toggle();
      } else last = { t: now, x: e.clientX, y: e.clientY };
    };
    const onCancel = (e: PointerEvent) => {
      if (e.pointerType === "touch") touches = Math.max(0, touches - 1);
      down = null;
    };
    const onDbl = (e: MouseEvent) => {
      e.preventDefault();
      toggle();
    };
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onCancel);
    el.addEventListener("dblclick", onDbl);
    return () => {
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onCancel);
      el.removeEventListener("dblclick", onDbl);
    };
  }, [gl]);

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
      smoothTime={0.25}
      draggingSmoothTime={0.06}
      dollySpeed={0.9}
      truckSpeed={1.6}
      dollyToCursor
      boundaryFriction={0}
    />
  );
}
