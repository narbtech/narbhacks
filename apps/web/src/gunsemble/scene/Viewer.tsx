"use client";

import { PerformanceMonitor } from "@react-three/drei";
import {
  Canvas,
  type ThreeEvent,
  useFrame,
  useThree,
} from "@react-three/fiber";
import {
  EffectComposer,
  N8AO,
  ToneMapping,
  Vignette,
  wrapEffect,
} from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { GlbPart, useAssetFor } from "../assets/GlbPart";
import {
  emphasise,
  ghostMaterial,
  materialFor,
  setMaterialDetail,
} from "../materials";
import { defaultBuild } from "../platforms";
import { type Quality, selectShown, useStore } from "../state/store";
import type { Emitter, PartInstance, PlatformDef, PlatformId } from "../types";
import { keepAwake, lastActivity, setWakeHandler } from "./awake";
import { partBox, S } from "./boxes";
import { bridge } from "./bridge";
import { EdgeBreakEffect } from "./edges";
import { CachedShadowMaps, ContactShadow, markModelDirty } from "./grounding";
import { Rig } from "./Rig";
import { backdrop, buildStudioEnvironment } from "./studio";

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
      // still travelling: keep drawing until the part has arrived
      if (
        settle.current > 0.002 ||
        Math.abs(g.position.x - tx) +
          Math.abs(g.position.y - ty) +
          Math.abs(g.position.z - tz) >
          0.02
      )
        keepAwake();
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
          onStatus={(status) => {
            setAssetReady(status === "ready");
            // the licensed model has a different footprint: redraw the shadows
            markModelDirty();
          }}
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
/* studio                                                              */
/* ------------------------------------------------------------------ */

/**
 * Tone mapping: Khronos PBR Neutral. It was made for product rendering: base
 * colours below the shoulder come through unchanged, so a Flat Dark Earth or
 * OD Green swatch reads as the chip it was picked from, and dark parts keep
 * their separation. ACES lifted contrast but crushed black-on-black detail and
 * pushed the coloured coatings towards orange; AgX kept the shadows but greyed
 * the blacks and desaturated the coatings.
 */
const TONE = THREE.NeutralToneMapping;
const TONE_MODE = ToneMappingMode.NEUTRAL;
const EXPOSURE = 1;
/** Overall light level of the studio (environment and overhead light). */
const STUDIO_LEVEL = 1.9;

/** Prefiltered environment size per tier: 512 keeps streaks on polished steel crisp. */
const ENV_SIZE: Record<Quality, number> = {
  high: 512,
  balanced: 512,
  lite: 256,
};

/**
 * The studio. Reflections come from a generated environment (see studio.ts)
 * that turns with the camera's heading, so every view of the gun is lit as a
 * turntable product shot is: the strips stay behind the camera and the rim
 * strip behind the gun whichever side the customer looks at. One overhead
 * light stays fixed to the room and casts the self-shadows; being straight
 * overhead it agrees with the overhead softbox from every heading, and being
 * fixed its shadows never swim. Mounted by the configurator, the landing
 * hero and the accessory gallery.
 */
export function Studio() {
  const scene = useThree((s) => s.scene);
  const gl = useThree((s) => s.gl);
  const quality = useStore((s) => s.quality);
  const size = ENV_SIZE[quality];
  const shadows = quality !== "lite";
  const shadowRes = quality === "high" ? 2048 : 1024;

  useEffect(() => {
    scene.background = backdrop();
    return () => {
      scene.background = null;
    };
  }, [scene]);

  useEffect(() => {
    const target = buildStudioEnvironment(gl, size);
    scene.environment = target.texture;
    // the studio's overall level; exposure stays at 1 so the backdrop (which
    // is not tone mapped on the plain path) matches on every tier
    scene.environmentIntensity = STUDIO_LEVEL;
    return () => {
      if (scene.environment === target.texture) scene.environment = null;
      target.dispose();
    };
  }, [gl, scene, size]);

  useFrame(({ camera }) => {
    // heading from the camera's right vector: stable even looking straight down
    const e = camera.matrixWorld.elements;
    scene.environmentRotation.y = Math.atan2(-e[2], e[0]);
  });

  return (
    <directionalLight
      key={`${shadowRes}${shadows}`}
      position={[0.8, 10, 1.6]}
      intensity={1.1 * STUDIO_LEVEL}
      color="#fff4e8"
      castShadow={shadows}
      shadow-mapSize={[shadowRes, shadowRes]}
      shadow-camera-left={-8}
      shadow-camera-right={8}
      shadow-camera-top={5}
      shadow-camera-bottom={-5}
      shadow-camera-near={2}
      shadow-camera-far={20}
      shadow-bias={-0.0004}
      shadow-normalBias={0.02}
      shadow-radius={6}
      // an overhead softbox only half-darkens what is under a rail or optic
      shadow-intensity={0.6}
    />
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
        // the picture is taken from the next drawn frame
        keepAwake();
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

/** How long nothing has to happen before drawing stops. */
const IDLE_MS = 2000;

/**
 * Stops the render loop while nothing moves and restarts it on demand (see
 * `awake.ts`). Wakes on input over the model, on any change to the build, on a
 * tap or key press anywhere (those nearly always lead to a change), on resize
 * and on `keepAwake()`. While the camera is moving it never sleeps, so the
 * turntable spin and eased camera moves are unaffected.
 */
function IdleSleep() {
  const gl = useThree((s) => s.gl);
  const setFrameloop = useThree((s) => s.setFrameloop);
  const invalidate = useThree((s) => s.invalidate);
  const asleep = useRef(false);
  const seen = useRef(new THREE.Matrix4());

  useEffect(() => {
    setWakeHandler(() => {
      if (!asleep.current) return;
      asleep.current = false;
      // restarting the loop also restarts its clock, so the first frame after
      // a long rest does not arrive with a huge time step
      setFrameloop("always");
      invalidate();
    });
    keepAwake();
    const poke = () => keepAwake();
    const el = gl.domElement;
    const passive = { passive: true, capture: true } as const;
    const onModel = [
      "pointerdown",
      "pointermove",
      "pointerup",
      "wheel",
      "touchstart",
      "touchmove",
    ] as const;
    const anywhere = ["pointerup", "click", "keydown"] as const;
    for (const e of onModel) el.addEventListener(e, poke, passive);
    for (const e of anywhere) window.addEventListener(e, poke, passive);
    window.addEventListener("resize", poke);
    document.addEventListener("visibilitychange", poke);
    const unsubscribe = useStore.subscribe(poke);
    return () => {
      setWakeHandler(null);
      for (const e of onModel) el.removeEventListener(e, poke, passive);
      for (const e of anywhere) window.removeEventListener(e, poke, passive);
      window.removeEventListener("resize", poke);
      document.removeEventListener("visibilitychange", poke);
      unsubscribe();
    };
  }, [gl, setFrameloop, invalidate]);

  useFrame(({ camera }) => {
    if (!seen.current.equals(camera.matrixWorld)) {
      seen.current.copy(camera.matrixWorld);
      keepAwake();
      return;
    }
    if (!asleep.current && performance.now() - lastActivity() > IDLE_MS) {
      asleep.current = true;
      setFrameloop("demand");
    }
  });
  return null;
}

const EdgeBreaks = wrapEffect(EdgeBreakEffect);

/**
 * The image pipeline, in scene-linear light until the tone curve: ambient
 * occlusion for recesses, edge breaks on convex corners, tone mapping and a
 * light vignette. `balanced` keeps every pass and halves the occlusion's
 * resolution, which is where the cost is.
 *
 * There is no bloom. A luminance threshold cannot single out the emitters
 * here: a red dot that still reads red after tone mapping is dimmer, in
 * luminance, than the studio's strips reflected in polished steel, so any
 * threshold that caught the dot also haloed the chrome. Emitters instead
 * stay saturated and simply read as lit.
 */
function Effects({ quality }: { quality: Quality }) {
  const high = quality === "high";
  return (
    <EffectComposer multisampling={4} enableNormalPass={false}>
      <N8AO
        aoRadius={0.16}
        distanceFalloff={0.6}
        intensity={2.6}
        quality={high ? "high" : "low"}
        halfRes={!high}
        depthAwareUpsampling
      />
      <EdgeBreaks strength={1.2} />
      <ToneMapping mode={TONE_MODE} />
      <Vignette offset={0.3} darkness={0.3} />
    </EffectComposer>
  );
}

/** The composer needs float colour buffers; without them the plain path is used. */
function useCanCompose(): boolean {
  const gl = useThree((s) => s.gl);
  return useMemo(
    () =>
      gl.capabilities.isWebGL2 && gl.extensions.has("EXT_color_buffer_float"),
    [gl]
  );
}

function Scene() {
  const def = useStore((s) => s.def);
  const parts = useStore((s) => selectShown(s).assembly.parts);
  const quality = useStore((s) => s.quality);
  const gl = useThree((s) => s.gl);
  const canCompose = useCanCompose();
  const composed = quality !== "lite" && canCompose;

  const origin = useMemo(
    () => (def ? platformOrigin(def) : new THREE.Vector3()),
    [def]
  );
  // the floor sits just under whatever is fitted now (a longer magazine lowers it)
  const ground = useMemo(() => {
    if (!def) return null;
    const box = buildBox(def.assemble(defaultBuild(def)).parts, 0);
    box.union(buildBox(parts, 0));
    const c = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    return {
      y: (box.min.y - origin.y) * S - 0.1,
      cx: (c.x - origin.x) * S,
      cz: c.z * S,
      width: size.x * S + 2.6,
      depth: Math.max(size.z * S + 2.6, 3.4),
    };
  }, [def, parts, origin]);

  useEffect(() => {
    gl.toneMapping = TONE;
    gl.toneMappingExposure = EXPOSURE;
  }, [gl]);

  useEffect(() => {
    setMaterialDetail(quality !== "lite");
  }, [quality]);

  // cached shadows are redrawn only while the model itself changes
  useEffect(
    () =>
      useStore.subscribe((s, p) => {
        if (
          s.assembly !== p.assembly ||
          s.preview !== p.preview ||
          s.explode !== p.explode ||
          s.hidden !== p.hidden ||
          s.isolate !== p.isolate ||
          (s.isolate && s.selected !== p.selected)
        )
          markModelDirty();
      }),
    []
  );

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
      <CachedShadowMaps />
      {def ? (
        <>
          <group scale={S} position={[-origin.x * S, -origin.y * S, 0]}>
            {parts.map((p) => (
              <PartView key={`${def.id}/${p.key}`} part={p} />
            ))}
          </group>
          {ground ? (
            <ContactShadow
              {...ground}
              resolution={quality === "lite" ? 256 : 512}
              hidden={exploded}
            />
          ) : null}
          <Rig parts={parts} origin={origin} />
        </>
      ) : null}
      <BridgeSync />
      <IdleSleep />
      {composed ? <Effects quality={quality} /> : <PlainRender />}
      <CaptureTap />
    </>
  );
}

/** Exploded parts drop below the floor, so the floor steps aside. */
const exploded = () => useStore.getState().explode >= 0.02;

/* ------------------------------------------------------------------ */
/* adapting to the device                                              */
/* ------------------------------------------------------------------ */

/** Highest device pixel ratio each tier renders at. */
const DPR_MAX: Record<Quality, number> = { high: 2, balanced: 2, lite: 1.5 };
const DPR_FLOOR = 1.25;

/** An explicit `?q=` (tests, support) or an automated browser fixes the tier. */
function autoAllowed(): boolean {
  if (typeof window === "undefined") return false;
  if (new URLSearchParams(window.location.search).has("q")) return false;
  return !navigator.webdriver;
}

interface AdaptState {
  enabled: boolean;
  /** Tier the adapter itself asked for, so it can tell its own change from a person's. */
  expect: Quality | null;
  /** Declines seen at `balanced` with the resolution already at its floor. */
  strikes: number;
}

/**
 * Watches the frame rate once the model has settled and steps down gently:
 * first the resolution (2 -> 1.625 -> 1.25 device pixels), then `high` to
 * `balanced`, and only after two more sustained declines `balanced` to
 * `lite`. Each decision needs four seconds of mostly slow frames, so loading,
 * shader compiles and a one-off hitch never count. It never raises the tier
 * itself (only the resolution, within the tier), gives up after a few
 * flip-flops, and stops for good once a person picks a tier.
 */
function Adapt({
  state,
  dpr,
  setDpr,
}: {
  state: AdaptState;
  dpr: number;
  setDpr: (v: number) => void;
}) {
  const def = useStore((s) => s.def?.id);
  const [armed, setArmed] = useState(false);
  // biome-ignore lint/correctness/useExhaustiveDependencies: re-arm after each platform load
  useEffect(() => {
    setArmed(false);
    const t = window.setTimeout(() => setArmed(true), 6000);
    return () => window.clearTimeout(t);
  }, [def]);
  if (!armed || !state.enabled) return null;
  return (
    <PerformanceMonitor
      key={def}
      ms={400}
      iterations={10}
      threshold={0.75}
      bounds={(hz) => [24, hz > 90 ? 70 : 55]}
      flipflops={4}
      onFallback={() => {
        state.enabled = false;
      }}
      onIncline={() => {
        if (!state.enabled) return;
        const q = useStore.getState().quality;
        if (dpr < DPR_MAX[q]) setDpr(Math.min(DPR_MAX[q], dpr + 0.25));
      }}
      onDecline={() => {
        if (!state.enabled) return;
        const { quality, setQuality } = useStore.getState();
        if (dpr > DPR_FLOOR) {
          setDpr(Math.max(DPR_FLOOR, dpr - 0.375));
        } else if (quality === "high") {
          state.expect = "balanced";
          setDpr(1.5);
          setQuality("balanced");
        } else if (quality === "balanced" && ++state.strikes >= 2) {
          state.expect = "lite";
          setQuality("lite");
        }
      }}
    />
  );
}

export default function Viewer() {
  const quality = useStore((s) => s.quality);
  const [dpr, setDpr] = useState(() => DPR_MAX[quality]);
  const adapt = useRef<AdaptState>({
    enabled: autoAllowed(),
    expect: null,
    strikes: 0,
  });
  const prev = useRef(quality);
  useEffect(() => {
    if (prev.current === quality) return;
    prev.current = quality;
    const a = adapt.current;
    if (a.expect === quality) {
      a.expect = null;
      return;
    }
    // a person chose this tier: honour it and stop adapting
    a.enabled = false;
    setDpr(DPR_MAX[quality]);
  }, [quality]);

  return (
    <Canvas
      shadows="percentage"
      dpr={[1, Math.min(dpr, DPR_MAX[quality])]}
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
        gl.toneMapping = TONE;
        gl.toneMappingExposure = EXPOSURE;
      }}
      style={{ touchAction: "none" }}
      fallback={
        <p style={{ padding: 32, textAlign: "center" }}>
          This browser could not start WebGL, which the 3D view needs. Try
          another browser or switch hardware acceleration on.
        </p>
      }
    >
      <Adapt state={adapt.current} dpr={dpr} setDpr={setDpr} />
      <Scene />
    </Canvas>
  );
}
