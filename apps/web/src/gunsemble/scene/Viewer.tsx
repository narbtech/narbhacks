"use client";

import {
  Environment,
  Lightformer,
  PerformanceMonitor,
} from "@react-three/drei";
import {
  Canvas,
  type ThreeEvent,
  useFrame,
  useThree,
} from "@react-three/fiber";
import {
  Bloom,
  EffectComposer,
  N8AO,
  ToneMapping,
  Vignette,
} from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { GlbPart, useAssetFor } from "../assets/GlbPart";
import { emphasise, ghostMaterial, materialFor } from "../materials";
import { defaultBuild } from "../platforms";
import { selectShown, useStore } from "../state/store";
import type { Emitter, PartInstance, PlatformDef, PlatformId } from "../types";
import { partBox, S } from "./boxes";
import { bridge } from "./bridge";
import { Rig } from "./Rig";

function buildBox(
  parts: PartInstance[],
  t: number,
  skip?: Record<string, boolean>
): THREE.Box3 {
  const box = new THREE.Box3();
  for (const p of parts) {
    if (skip?.[p.key]) continue;
    box.union(partBox(p, t, new THREE.Box3()));
  }
  return box;
}

const NO_FINISHES: Record<string, string> = {};
const origins = new Map<PlatformId, THREE.Vector3>();
/**
 * Point of the gun that sits at the scene origin. Taken from the platform's
 * default build so swapping parts never makes the whole model jump.
 */
function platformOrigin(def: PlatformDef): THREE.Vector3 {
  let o = origins.get(def.id);
  if (!o) {
    const parts = def.assemble(defaultBuild(def)).parts;
    o = buildBox(parts, 0).getCenter(new THREE.Vector3());
    o.z = 0;
    origins.set(def.id, o);
  }
  return o;
}

/* ------------------------------------------------------------------ */
/* parts                                                               */
/* ------------------------------------------------------------------ */

function Beam({ emitter }: { emitter: Emitter }) {
  const [x, y, z] = emitter.at;
  if (emitter.kind === "laser") {
    const len = 6000;
    return (
      <group position={[x, y, z]}>
        <mesh
          position={[len / 2, 0, 0]}
          rotation={[0, 0, -Math.PI / 2]}
          raycast={() => null}
        >
          <cylinderGeometry args={[0.55, 0.55, len, 6, 1, true]} />
          <meshBasicMaterial color={emitter.color} toneMapped={false} />
        </mesh>
        <mesh
          position={[len / 2, 0, 0]}
          rotation={[0, 0, -Math.PI / 2]}
          raycast={() => null}
        >
          <cylinderGeometry args={[2.4, 2.4, len, 8, 1, true]} />
          <meshBasicMaterial
            color={emitter.color}
            transparent
            opacity={0.14}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      </group>
    );
  }
  const len = 1500;
  return (
    <group position={[x, y, z]}>
      {[
        [260, 0.05],
        [120, 0.09],
      ].map(([r, opacity]) => (
        <mesh
          key={r}
          position={[len / 2, 0, 0]}
          rotation={[0, 0, Math.PI / 2]}
          raycast={() => null}
        >
          <coneGeometry args={[r, len, 40, 1, true]} />
          <meshBasicMaterial
            color={emitter.color}
            transparent
            opacity={opacity}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            side={THREE.DoubleSide}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  );
}

function PartView({ part }: { part: PartInstance }) {
  const group = useRef<THREE.Group>(null);
  const isSelected = useStore((s) => s.selected === part.key);
  const isHovered = useStore((s) => s.hovered === part.key);
  const ghost = useStore(
    (s) => s.isolate && s.selected !== null && s.selected !== part.key
  );
  const hidden = useStore((s) => !!s.hidden[part.key]);
  const finishes =
    useStore((s) => selectShown(s).build?.finishes) ?? NO_FINISHES;
  const beams = useStore((s) => s.beams);
  // a licensed model registered for this product replaces the placeholder once it has loaded
  const asset = useAssetFor(part.product?.id);
  const [assetReady, setAssetReady] = useState(false);
  const showAsset = !!asset && assetReady && !ghost;

  // a freshly fitted part starts a little way out along its explode path and settles in
  const settle = useRef(1);
  const placed = useRef(false);
  const productId = part.product?.id;
  // biome-ignore lint/correctness/useExhaustiveDependencies: re-run when the product changes
  useEffect(() => {
    settle.current = 1;
  }, [productId]);

  useFrame((_, dt) => {
    const g = group.current;
    if (!g) return;
    const t = useStore.getState().explode;
    settle.current = THREE.MathUtils.damp(settle.current, 0, 5, dt);
    const k = t + settle.current * 0.14;
    const tx = part.at[0] + part.explode[0] * k;
    const ty = part.at[1] + part.explode[1] * k;
    const tz = part.at[2] + part.explode[2] * k;
    if (!placed.current) {
      g.position.set(tx, ty, tz);
      placed.current = true;
    } else {
      g.position.x = THREE.MathUtils.damp(g.position.x, tx, 9, dt);
      g.position.y = THREE.MathUtils.damp(g.position.y, ty, 9, dt);
      g.position.z = THREE.MathUtils.damp(g.position.z, tz, 9, dt);
    }
  });

  useEffect(() => {
    const g = group.current;
    if (!g) return;
    const box = new THREE.Box3();
    for (const piece of part.geo) {
      if (!piece.geo.boundingBox) piece.geo.computeBoundingBox();
      box.union(piece.geo.boundingBox as THREE.Box3);
    }
    const c = box.getCenter(new THREE.Vector3());
    bridge.anchors.set(part.key, {
      group: g,
      local: new THREE.Vector3(c.x, box.max.y, c.z),
      size: box.getSize(new THREE.Vector3()).length(),
    });
    return () => {
      if (bridge.anchors.get(part.key)?.group === g)
        bridge.anchors.delete(part.key);
    };
  }, [part.key, part.geo]);

  const emphasis = isSelected ? "selected" : isHovered ? "hover" : "none";
  const store = useStore.getState;

  const onOver = (e: ThreeEvent<PointerEvent>) => {
    if (e.pointerType !== "mouse") return;
    e.stopPropagation();
    store().hover(part.key);
  };
  const onOut = (e: ThreeEvent<PointerEvent>) => {
    if (e.pointerType !== "mouse") return;
    if (store().hovered === part.key) store().hover(null);
  };
  const onClick = (e: ThreeEvent<MouseEvent>) => {
    if (e.delta > 6) return; // that was an orbit drag, not a tap
    e.stopPropagation();
    store().select(store().selected === part.key ? null : part.key);
  };
  const onDouble = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    store().focusOn(part.key);
  };

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: a three.js object, not a DOM element; the parts list is the accessible way to select a part
    <group
      ref={group}
      rotation={[((part.roll ?? 0) * Math.PI) / 180, 0, 0]}
      visible={!hidden}
      onPointerOver={ghost || hidden ? undefined : onOver}
      onPointerOut={ghost || hidden ? undefined : onOut}
      onClick={ghost || hidden ? undefined : onClick}
      onDoubleClick={ghost || hidden ? undefined : onDouble}
    >
      {asset && !ghost ? (
        <GlbPart
          record={asset}
          onStatus={(status) => setAssetReady(status === "ready")}
        />
      ) : null}
      {part.geo.map((piece) => (
        <mesh
          visible={!showAsset}
          key={piece.mat}
          geometry={piece.geo}
          material={
            ghost
              ? ghostMaterial
              : emphasise(materialFor(piece.mat, finishes), emphasis)
          }
          castShadow={!ghost && piece.mat !== "glass"}
          receiveShadow={!ghost && piece.mat !== "glass"}
          renderOrder={piece.mat === "glass" || ghost ? 2 : 0}
          raycast={ghost || hidden ? () => null : THREE.Mesh.prototype.raycast}
        />
      ))}
      {beams && !hidden && !ghost
        ? part.emitters?.map((e) => (
            <Beam key={`${e.kind}${e.at.join()}`} emitter={e} />
          ))
        : null}
    </group>
  );
}
/* ------------------------------------------------------------------ */
/* scene                                                               */
/* ------------------------------------------------------------------ */

/** Graphite backdrop behind the model: lighter behind its centre, falling off to the edges. */
let backdropTexture: THREE.Texture | null = null;
function backdrop(): THREE.Texture {
  if (!backdropTexture) {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext("2d");
    if (ctx) {
      const g = ctx.createRadialGradient(256, 290, 0, 256, 290, 380);
      g.addColorStop(0, "#273140");
      g.addColorStop(0.45, "#121821");
      g.addColorStop(1, "#06080b");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 512, 512);
    }
    backdropTexture = new THREE.CanvasTexture(c);
    backdropTexture.colorSpace = THREE.SRGBColorSpace;
  }
  return backdropTexture;
}

export function Studio() {
  const rig = useRef<THREE.Group>(null);
  const dir = useMemo(() => new THREE.Vector3(), []);
  const scene = useThree((s) => s.scene);
  const shadows = useStore((s) => s.quality !== "lite");
  const shadowRes = useStore((s) => (s.quality === "high" ? 2048 : 1024));

  useEffect(() => {
    scene.background = backdrop();
    return () => {
      scene.background = null;
    };
  }, [scene]);

  useFrame(({ camera }) => {
    // the key, rim and fill lights orbit with the camera so every side of the
    // gun is lit the same way; the shadow light and the reflections stay
    // fixed to the room, so shadows do not swim as the view turns
    if (!rig.current) return;
    camera.getWorldDirection(dir);
    rig.current.rotation.y = Math.atan2(-dir.x, -dir.z);
  });

  return (
    <>
      <ambientLight intensity={0.12} />
      <group ref={rig}>
        <directionalLight position={[4, 9, 7]} intensity={1.15} />
        <directionalLight
          position={[-7, 3, -6]}
          intensity={1.1}
          color="#a9cdff"
        />
        <directionalLight
          position={[2, -5, 4]}
          intensity={0.34}
          color="#dfe9ff"
        />
      </group>
      <directionalLight
        key={shadowRes}
        position={[2.5, 9, 3.5]}
        intensity={1}
        castShadow={shadows}
        shadow-mapSize={[shadowRes, shadowRes]}
        shadow-camera-left={-9}
        shadow-camera-right={9}
        shadow-camera-top={7}
        shadow-camera-bottom={-7}
        shadow-camera-near={0.5}
        shadow-camera-far={30}
        shadow-bias={-0.0006}
        shadow-normalBias={0.02}
        shadow-radius={5}
      />
      <Environment resolution={256} frames={1} environmentIntensity={2}>
        <color attach="background" args={["#05070a"]} />
        {/* overhead softbox */}
        <Lightformer
          form="rect"
          intensity={3.4}
          position={[0, 7, 0]}
          rotation-x={Math.PI / 2}
          scale={[18, 7, 1]}
        />
        {/* long strips either side that draw highlights down barrels and rails */}
        <Lightformer
          form="rect"
          intensity={4}
          position={[0, 2.5, 9]}
          scale={[24, 2, 1]}
        />
        <Lightformer
          form="rect"
          intensity={4}
          position={[0, 2.5, -9]}
          rotation-y={Math.PI}
          scale={[24, 2, 1]}
        />
        {/* thin cool strips low down: the blue edge light of the brand */}
        <Lightformer
          form="rect"
          intensity={1.8}
          position={[0, -1.5, 8]}
          scale={[20, 0.6, 1]}
          color="#8fc4ff"
        />
        <Lightformer
          form="rect"
          intensity={1.8}
          position={[0, -1.5, -8]}
          rotation-y={Math.PI}
          scale={[20, 0.6, 1]}
          color="#8fc4ff"
        />
        <Lightformer
          form="rect"
          intensity={2.6}
          position={[11, 2, 0]}
          rotation-y={-Math.PI / 2}
          scale={[8, 5, 1]}
        />
        <Lightformer
          form="rect"
          intensity={2.6}
          position={[-11, 2, 0]}
          rotation-y={Math.PI / 2}
          scale={[8, 5, 1]}
        />
        <Lightformer
          form="rect"
          intensity={0.8}
          position={[0, -7, 0]}
          rotation-x={-Math.PI / 2}
          scale={[20, 8, 1]}
        />
      </Environment>
    </>
  );
}

/** Publishes the camera each frame and lets DOM overlays place themselves. Mount last. */
function BridgeSync() {
  useFrame(({ camera, size }) => {
    bridge.camera = camera;
    bridge.width = size.width;
    bridge.height = size.height;
    bridge.onFrame?.();
  });
  return null;
}

/**
 * Ground that shows only the model's shadow. It is there while the gun is in
 * one piece; exploded parts drop below it, so it steps aside.
 */
function ShadowFloor({ y }: { y: number }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(() => {
    if (ref.current) ref.current.visible = useStore.getState().explode < 0.02;
  });
  return (
    <mesh
      ref={ref}
      rotation-x={-Math.PI / 2}
      position-y={y}
      receiveShadow
      raycast={() => null}
    >
      <planeGeometry args={[80, 80]} />
      <shadowMaterial transparent opacity={0.42} />
    </mesh>
  );
}

/** Draws the frame when no effect composer is doing it (see CaptureTap). */
function PlainRender() {
  useFrame(({ gl, scene, camera }) => {
    gl.render(scene, camera);
  }, 1);
  return null;
}

/**
 * Serves `bridge.capture()`. It runs after the frame has been drawn (render
 * priority 2), while the canvas still holds it, so no preserved drawing
 * buffer is needed. Registering at a positive priority also means the scene
 * must be drawn by the composer or by PlainRender at priority 1.
 */
function CaptureTap() {
  const waiting = useRef<
    { resolve(url: string | null): void; maxWidth?: number }[]
  >([]);
  useEffect(() => {
    bridge.capture = (maxWidth) =>
      new Promise((resolve) => {
        waiting.current.push({ resolve, maxWidth });
      });
    return () => {
      for (const w of waiting.current.splice(0)) w.resolve(null);
      bridge.capture = async () => null;
    };
  }, []);
  useFrame(({ gl }) => {
    if (!waiting.current.length) return;
    const source = gl.domElement;
    for (const { resolve, maxWidth } of waiting.current.splice(0)) {
      try {
        if (maxWidth && source.width > maxWidth) {
          const small = document.createElement("canvas");
          small.width = maxWidth;
          small.height = Math.round((source.height * maxWidth) / source.width);
          small
            .getContext("2d")
            ?.drawImage(source, 0, 0, small.width, small.height);
          resolve(small.toDataURL("image/jpeg", 0.86));
        } else {
          resolve(source.toDataURL("image/jpeg", 0.92));
        }
      } catch {
        resolve(null);
      }
    }
  }, 2);
  return null;
}

/** Ambient occlusion, glow on lit emitters, filmic tone mapping and a soft vignette. */
function Effects() {
  const gl = useThree((st) => st.gl);
  useEffect(() => {
    // Through the composer the whole frame, backdrop included, passes the
    // filmic curve, which reads darker than the direct path. Lift exposure so
    // both quality tiers land at the same brightness.
    gl.toneMappingExposure = 1.32;
    return () => {
      gl.toneMappingExposure = 1;
    };
  }, [gl]);
  return (
    <EffectComposer multisampling={4} enableNormalPass={false}>
      <N8AO
        aoRadius={0.34}
        distanceFalloff={1}
        intensity={2.2}
        quality="medium"
        halfRes
      />
      <Bloom
        mipmapBlur
        luminanceThreshold={1.3}
        luminanceSmoothing={0.2}
        intensity={0.4}
      />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      <Vignette offset={0.32} darkness={0.36} />
    </EffectComposer>
  );
}

function Scene() {
  const def = useStore((s) => s.def);
  const parts = useStore((s) => selectShown(s).assembly.parts);
  const quality = useStore((s) => s.quality);
  const { origin, floorY } = useMemo(() => {
    if (!def) return { origin: new THREE.Vector3(), floorY: -2 };
    const o = platformOrigin(def);
    const box = buildBox(def.assemble(defaultBuild(def)).parts, 0);
    return { origin: o, floorY: (box.min.y - o.y) * S - 0.3 };
  }, [def]);

  // overlays ask where a gun-space point lands on screen
  useEffect(() => {
    const v = new THREE.Vector3();
    bridge.project = (point) => {
      if (!bridge.camera) return null;
      v.set(
        (point[0] - origin.x) * S,
        (point[1] - origin.y) * S,
        point[2] * S
      ).project(bridge.camera);
      if (v.z > 1) return null;
      return {
        x: (v.x * 0.5 + 0.5) * bridge.width,
        y: (-v.y * 0.5 + 0.5) * bridge.height,
      };
    };
    return () => {
      bridge.project = () => null;
    };
  }, [origin]);

  return (
    <>
      <Studio />
      {def ? (
        <>
          <group scale={S} position={[-origin.x * S, -origin.y * S, 0]}>
            {parts.map((p) => (
              <PartView key={`${def.id}/${p.key}`} part={p} />
            ))}
          </group>
          {quality !== "lite" ? <ShadowFloor y={floorY} /> : null}
          <Rig parts={parts} origin={origin} />
        </>
      ) : null}
      <BridgeSync />
      {quality === "high" ? <Effects /> : <PlainRender />}
      <CaptureTap />
    </>
  );
}

export default function Viewer() {
  // a slow device steps down one tier, once; the customer can raise it again
  const lowered = useRef(false);
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ fov: 26, near: 0.05, far: 400, position: [6, 3, 14] }}
      gl={{
        antialias: true,
        alpha: false,
        powerPreference: "high-performance",
      }}
      onPointerMissed={(e) => {
        if (e.type === "click") useStore.getState().select(null);
      }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1;
      }}
      style={{ touchAction: "none" }}
      fallback={
        <p style={{ padding: 32, textAlign: "center" }}>
          This browser could not start WebGL, which the 3D view needs. Try
          another browser or switch hardware acceleration on.
        </p>
      }
    >
      <PerformanceMonitor
        onDecline={() => {
          if (lowered.current) return;
          lowered.current = true;
          const { quality, setQuality } = useStore.getState();
          if (quality === "high") setQuality("balanced");
          else if (quality === "balanced") setQuality("lite");
        }}
      />
      <Scene />
    </Canvas>
  );
}
