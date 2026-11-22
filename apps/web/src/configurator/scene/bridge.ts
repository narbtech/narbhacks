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
} = {
  camera: null,
  width: 0,
  height: 0,
  anchors: new Map(),
  onFrame: null,
};
