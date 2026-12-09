"use client";

/**
 * Grounding: a soft contact shadow under the model, and the change tracker
 * that lets every shadow be cached.
 *
 * The model stands still almost all the time; only the camera moves. Both the
 * contact shadow and the overhead light's shadow map depend on the model and
 * not on the camera, so they are redrawn only while something about the
 * model changes (a part swap, the explode slider, a part settling into
 * place) and cost nothing while the customer orbits. That is what lets phones
 * keep soft shadows.
 *
 * The contact shadow renders the model's underside once into a small target
 * from below, storing how close each point is to the floor in two channels:
 * a tight "contact" term for parts within a few centimetres of the floor and
 * a broad "ambient" term for the whole gun. The contact term is blurred a
 * little and the ambient term a lot, so the shadow is crisp where something
 * nearly touches and opens into a wide penumbra elsewhere, as under a large
 * overhead softbox.
 */
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

/* ------------------------------------------------------------------ */
/* change tracking                                                     */
/* ------------------------------------------------------------------ */

let dirtyUntil = 0;
/** Seconds of redrawing after a change: covers the settle and explode animations. */
const SETTLE = 1.8;

/** Something about the model changed: redraw cached shadows for a moment. */
export function markModelDirty(): void {
  dirtyUntil = Math.max(dirtyUntil, performance.now() / 1000 + SETTLE);
}

/** True while cached shadows should be redrawn. */
export function modelDirty(): boolean {
  return performance.now() / 1000 < dirtyUntil;
}

/**
 * Keeps the renderer's shadow map cached: it is only re-rendered while the
 * model is changing, plus a slow safety refresh.
 */
export function CachedShadowMaps() {
  const gl = useThree((s) => s.gl);
  const last = useRef(0);
  useEffect(() => {
    gl.shadowMap.autoUpdate = false;
    gl.shadowMap.needsUpdate = true;
    markModelDirty();
    return () => {
      gl.shadowMap.autoUpdate = true;
    };
  }, [gl]);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    // the clock starts again from zero when drawing resumes after a rest
    if (t < last.current) last.current = t - 4;
    if (modelDirty() || t - last.current > 3) {
      gl.shadowMap.needsUpdate = true;
      last.current = t;
    }
  });
  return null;
}

/* ------------------------------------------------------------------ */
/* contact shadow                                                      */
/* ------------------------------------------------------------------ */

const depthVert = /* glsl */ `
varying float vHeight;
uniform float floorY;
void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vHeight = world.y - floorY;
  gl_Position = projectionMatrix * viewMatrix * world;
}
`;
const depthFrag = /* glsl */ `
varying float vHeight;
uniform float contactRange;
uniform float ambientRange;
void main() {
  float c = clamp(1.0 - vHeight / contactRange, 0.0, 1.0);
  float a = clamp(1.0 - vHeight / ambientRange, 0.0, 1.0);
  gl_FragColor = vec4(c * c, a, 0.0, 1.0);
}
`;

const quadVert = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;
/** Separable 9-tap Gaussian. */
const blurFrag = /* glsl */ `
uniform sampler2D src;
uniform vec2 step;
varying vec2 vUv;
void main() {
  vec4 s = texture2D(src, vUv) * 0.2270270270;
  s += (texture2D(src, vUv + step * 1.3846153846) + texture2D(src, vUv - step * 1.3846153846)) * 0.3162162162;
  s += (texture2D(src, vUv + step * 3.2307692308) + texture2D(src, vUv - step * 3.2307692308)) * 0.0702702703;
  gl_FragColor = s;
}
`;

const floorVert = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;
const floorFrag = /* glsl */ `
uniform sampler2D tight;
uniform sampler2D wide;
uniform float contact;
uniform float ambient;
varying vec2 vUv;
void main() {
  // the plane's v runs towards -z, the target's towards +z
  vec2 st = vec2(vUv.x, 1.0 - vUv.y);
  float c = texture2D(tight, st).r;
  float a = texture2D(wide, st).g;
  // fade to nothing before the edge of the plane, so it never shows as a rectangle
  vec2 e = min(vUv, 1.0 - vUv);
  float fade = smoothstep(0.0, 0.18, e.x) * smoothstep(0.0, 0.3, e.y);
  float alpha = (1.0 - (1.0 - c * contact) * (1.0 - a * ambient)) * fade;
  gl_FragColor = vec4(0.0, 0.0, 0.0, alpha);
}
`;

interface ContactShadowProps {
  /** World height of the floor. */
  y: number;
  /** World x and z of the footprint's centre. */
  cx: number;
  cz: number;
  /** World-space footprint (x along the gun, z across) to cover. */
  width: number;
  depth: number;
  /** Texels along the long side of the target. */
  resolution: number;
  /** World height over which parts still darken the floor. */
  height?: number;
  /** Hidden while true (the exploded view drops parts below the floor). */
  hidden?: () => boolean;
}

export function ContactShadow({
  y,
  cx,
  cz,
  width,
  depth,
  resolution,
  height = 3.4,
  hidden,
}: ContactShadowProps) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const mesh = useRef<THREE.Mesh>(null);
  const last = useRef(-1);

  const kit = useMemo(() => {
    const w = resolution;
    const h = Math.max(32, Math.round((resolution * depth) / width));
    const opts = { type: THREE.HalfFloatType, depthBuffer: false };
    const raw = new THREE.WebGLRenderTarget(w, h, {
      type: THREE.HalfFloatType,
    });
    const ping = new THREE.WebGLRenderTarget(w, h, opts);
    const tight = new THREE.WebGLRenderTarget(w, h, opts);
    const hw = Math.max(16, w >> 1);
    const hh = Math.max(16, h >> 1);
    const ping2 = new THREE.WebGLRenderTarget(hw, hh, opts);
    const wide = new THREE.WebGLRenderTarget(hw, hh, opts);

    const cam = new THREE.OrthographicCamera(
      -width / 2,
      width / 2,
      depth / 2,
      -depth / 2,
      0,
      height
    );
    // looking straight up from the floor; image x follows world x, image y follows world -z
    cam.position.set(cx, y, cz);
    cam.up.set(0, 0, 1);
    cam.lookAt(cx, y + 1, cz);
    cam.updateMatrixWorld();

    const depthMat = new THREE.ShaderMaterial({
      vertexShader: depthVert,
      fragmentShader: depthFrag,
      side: THREE.DoubleSide,
      uniforms: {
        floorY: { value: y },
        contactRange: { value: 0.45 },
        ambientRange: { value: height },
      },
    });
    const blurMat = new THREE.ShaderMaterial({
      vertexShader: quadVert,
      fragmentShader: blurFrag,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        src: { value: null },
        step: { value: new THREE.Vector2() },
      },
    });
    const quadScene = new THREE.Scene();
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), blurMat);
    quad.frustumCulled = false;
    quadScene.add(quad);
    const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const floorMat = new THREE.ShaderMaterial({
      vertexShader: floorVert,
      fragmentShader: floorFrag,
      transparent: true,
      depthWrite: false,
      uniforms: {
        tight: { value: tight.texture },
        wide: { value: wide.texture },
        contact: { value: 0.55 },
        ambient: { value: 0.45 },
      },
    });
    return {
      raw,
      ping,
      tight,
      ping2,
      wide,
      cam,
      depthMat,
      blurMat,
      quadScene,
      quad,
      quadCam,
      floorMat,
    };
  }, [y, cx, cz, width, depth, resolution, height]);

  useEffect(() => {
    markModelDirty();
    return () => {
      kit.raw.dispose();
      kit.ping.dispose();
      kit.tight.dispose();
      kit.ping2.dispose();
      kit.wide.dispose();
      kit.depthMat.dispose();
      kit.blurMat.dispose();
      kit.quad.geometry.dispose();
      kit.floorMat.dispose();
    };
  }, [kit]);

  // things that must not darken the floor: the floor itself, beams, glass, ghosts
  const hiddenList = useMemo<THREE.Object3D[]>(() => [], []);
  const collect = useMemo(
    () => (o: THREE.Object3D) => {
      const m = o as THREE.Mesh;
      if (m.isMesh && o.visible && !m.castShadow) {
        o.visible = false;
        hiddenList.push(o);
      }
    },
    [hiddenList]
  );

  const blur = (
    src: THREE.WebGLRenderTarget,
    dst: THREE.WebGLRenderTarget,
    sx: number,
    sy: number
  ) => {
    kit.blurMat.uniforms.src.value = src.texture;
    (kit.blurMat.uniforms.step.value as THREE.Vector2).set(sx, sy);
    gl.setRenderTarget(dst);
    gl.render(kit.quadScene, kit.quadCam);
  };

  useFrame(({ clock }) => {
    const floor = mesh.current;
    if (!floor) return;
    const off = hidden?.() ?? false;
    floor.visible = !off;
    if (off) return;
    const t = clock.elapsedTime;
    // the clock starts again from zero when drawing resumes after a rest
    if (t < last.current) last.current = -1;
    if (!modelDirty() && last.current >= 0 && t - last.current < 3) return;
    last.current = t;

    const prevTarget = gl.getRenderTarget();
    const prevBackground = scene.background;
    const prevOverride = scene.overrideMaterial;
    const prevAutoClear = gl.autoClear;
    const prevShadowAuto = gl.shadowMap.autoUpdate;
    const prevShadowNeeds = gl.shadowMap.needsUpdate;
    hiddenList.length = 0;
    scene.traverse(collect);
    scene.background = null;
    scene.overrideMaterial = kit.depthMat;
    gl.autoClear = true;
    // this pass must not re-render the light's shadow map
    gl.shadowMap.autoUpdate = false;
    gl.shadowMap.needsUpdate = false;
    gl.setClearColor(0x000000, 0);

    gl.setRenderTarget(kit.raw);
    gl.render(scene, kit.cam);

    scene.overrideMaterial = prevOverride;
    scene.background = prevBackground;
    for (const o of hiddenList) o.visible = true;
    hiddenList.length = 0;

    const w = kit.raw.width;
    const h = kit.raw.height;
    // contact: a light blur at full resolution
    blur(kit.raw, kit.ping, 1.2 / w, 0);
    blur(kit.ping, kit.tight, 0, 1.2 / h);
    // ambient: a wide blur at half resolution, twice
    const hw = kit.wide.width;
    const hh = kit.wide.height;
    blur(kit.raw, kit.ping2, 2.5 / hw, 0);
    blur(kit.ping2, kit.wide, 0, 2.5 / hh);
    blur(kit.wide, kit.ping2, 2 / hw, 0);
    blur(kit.ping2, kit.wide, 0, 2 / hh);

    gl.setRenderTarget(prevTarget);
    gl.autoClear = prevAutoClear;
    gl.shadowMap.autoUpdate = prevShadowAuto;
    gl.shadowMap.needsUpdate = prevShadowNeeds;
  }, -1);

  return (
    <mesh
      ref={mesh}
      rotation-x={-Math.PI / 2}
      position={[cx, y + 0.002, cz]}
      material={kit.floorMat}
      renderOrder={1}
      raycast={() => null}
    >
      <planeGeometry args={[width, depth]} />
    </mesh>
  );
}
