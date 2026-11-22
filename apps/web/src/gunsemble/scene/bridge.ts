import type * as THREE from "three";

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
  onFrame: (() => void) | null;
  /** JPEG data URL of the current view, or null if the viewer is not up. */
  capture(maxWidth?: number): Promise<string | null>;
  /** Move the camera in (factor below 1) or out (above 1). */
  zoomBy(factor: number): void;
  /**
   * Gun-space point (mm) to viewport pixels, for overlays that follow the
   * model. Returns null when the point is behind the camera.
   */
  project(
    point: readonly [number, number, number]
  ): { x: number; y: number } | null;
} = {
  camera: null,
  width: 0,
  height: 0,
  anchors: new Map(),
  onFrame: null,
  capture: async () => null,
  zoomBy: () => {},
  project: () => null,
};
