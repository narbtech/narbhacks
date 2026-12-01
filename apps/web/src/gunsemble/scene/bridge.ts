import type * as THREE from "three";
import { keepAwake } from "./awake";

export interface Anchor {
  group: THREE.Group;
  /** Label point in the part's own frame: top centre of its bounding box. */
  local: THREE.Vector3;
  /** Bounding-box diagonal, used to rank which labels win when they collide. */
  size: number;
}

/**
 * Hand-off between the WebGL scene and the ordinary DOM around it. The scene
 * writes its camera and live part objects here every frame; DOM overlays
 * (the part labels) read them in `onFrame`, in step with the render loop.
 */
export const bridge: {
  camera: THREE.Camera | null;
  width: number;
  height: number;
  anchors: Map<string, Anchor>;
  /** Bumped whenever `anchors` gains or loses an entry, so overlays can cache what they derive from it. */
  anchorsVersion: number;
  onFrame: (() => void) | null;
  /** JPEG data URL of the current view, or null if the viewer is not up. */
  capture(maxWidth?: number): Promise<string | null>;
  /** Move the camera in (factor below 1) or out (above 1). */
  zoomBy(factor: number): void;
  /** Turn the camera around the model by these angles (degrees), for keyboard control. */
  orbit(azimuthDeg: number, polarDeg: number): void;
  /** Frame the whole firearm in the free area, keeping the current angle. */
  fit(): void;
  /** Camera distance from its target (scene units), or null when the viewer is not up. For tests and diagnostics. */
  distance(): number | null;
  /** What the renderer holds on the GPU, or null when the viewer is not up. For tests and diagnostics. */
  memory(): { geometries: number; textures: number; programs: number } | null;
  /**
   * Pixels of the viewport covered by interface (a sheet, a side panel), so
   * framing centres the model in what is left. Changing them re-frames.
   */
  insets: { top: number; right: number; bottom: number; left: number };
  setInsets(
    insets: Partial<{
      top: number;
      right: number;
      bottom: number;
      left: number;
    }>
  ): void;
  /**
   * Gun-space point (mm) to viewport pixels, for overlays that follow the
   * model. Returns null when the point is behind the camera.
   */
  project(
    point: readonly [number, number, number]
  ): { x: number; y: number } | null;
  /** Set by the camera rig: re-frame after the insets changed. */
  onInsets: (() => void) | null;
} = {
  camera: null,
  width: 0,
  height: 0,
  anchors: new Map(),
  anchorsVersion: 0,
  onFrame: null,
  capture: async () => null,
  zoomBy: () => {},
  fit: () => {},
  orbit: () => {},
  distance: () => null,
  memory: () => null,
  insets: { top: 84, right: 0, bottom: 108, left: 0 },
  setInsets(next) {
    bridge.insets = { ...bridge.insets, ...next };
    keepAwake();
    bridge.onInsets?.();
  },
  onInsets: null,
  project: () => null,
};

if (process.env.NODE_ENV !== "production" && typeof window !== "undefined") {
  // handle for test scripts: camera distance, fit, insets
  (
    window as unknown as { __gunsembleBridge?: typeof bridge }
  ).__gunsembleBridge = bridge;
}
