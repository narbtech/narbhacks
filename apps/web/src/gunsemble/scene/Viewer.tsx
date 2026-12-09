"use client";

import { PerformanceMonitor } from "@react-three/drei";
import {
  advance,
  Canvas,
  type ThreeEvent,
  useFrame,
  useThree,
} from "@react-three/fiber";
import {
  type ComponentType,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import * as THREE from "three";
import { acceleratedRaycast, computeBoundsTree } from "three-mesh-bvh";
import { GlbPart, useAssetFor } from "../assets/GlbPart";
import { weld } from "../geometry/kit";
import {
  emphasise,
  ghostMaterial,
  materialFor,
  setMaterialDetail,
} from "../materials";
import { defaultBuild } from "../platforms";
import { type Quality, selectShown, useStore } from "../state/store";
import type { Emitter, PartInstance, PlatformDef, PlatformId } from "../types";
import {
  framesHeld,
  holdFrames,
  keepAwake,
  lastActivity,
  requestFrame,
  setFrameHandler,
  setHoldHandler,
  setWakeHandler,
} from "./awake";
import { partBox, S } from "./boxes";
import { bridge } from "./bridge";
import { CachedShadowMaps, ContactShadow, markModelDirty } from "./grounding";
import { applyLook } from "./look";
import { Rig } from "./Rig";
import { explodeOffset } from "./staging";
import { buildStudioEnvironment, studioBackdrop } from "./studio";
import { prefetchSurfaceMaps, surfaceMapsReady } from "./textures";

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
/** Bounds of each platform's default build (gun space, assembled). */
const defaultBoxes = new Map<PlatformId, THREE.Box3>();
function defaultBox(def: PlatformDef): THREE.Box3 {
  let b = defaultBoxes.get(def.id);
  if (!b) {
    b = buildBox(def.assemble(defaultBuild(def)).parts, 0);
    defaultBoxes.set(def.id, b);
  }
  return b;
}

/**
 * Point of the gun that sits at the scene origin. Taken from the platform's
 * default build so swapping parts never makes the whole model jump.
 */
function platformOrigin(def: PlatformDef): THREE.Vector3 {
  const o = defaultBox(def).getCenter(new THREE.Vector3());
  o.z = 0;
  return o;
}

/* ------------------------------------------------------------------ */
/* input                                                               */
/* ------------------------------------------------------------------ */

/**
 * Hover highlighting needs a ray cast on every pointer move. Only a mouse or
 * trackpad hovers, so touch screens never pay for it.
 */
const FINE = "(pointer: fine)";
function watchPointer(changed: () => void): () => void {
  const mq = window.matchMedia?.(FINE);
  mq?.addEventListener("change", changed);
  return () => mq?.removeEventListener("change", changed);
}
function useFinePointer(): boolean {
  return useSyncExternalStore(
    watchPointer,
    () => !!window.matchMedia?.(FINE).matches,
    () => false
  );
}

const noRaycast = () => null;

/**
 * Bounding-volume trees make each hover ray test a handful of triangles
 * instead of every one. They are built in idle moments after the model is
 * shown, one part at a time; until a part has one, it is tested the slow way.
 */
const treeQueue = new Set<THREE.BufferGeometry>();
let treesScheduled = false;
const whenIdle: (cb: (d?: IdleDeadline) => void) => void =
  typeof window !== "undefined" && "requestIdleCallback" in window
    ? (cb) => window.requestIdleCallback(cb, { timeout: 1000 })
    : (cb) => setTimeout(() => cb(), 50);

function plantTrees(geos: Iterable<THREE.BufferGeometry>) {
  for (const g of geos) if (!g.boundsTree) treeQueue.add(g);
  if (treesScheduled || !treeQueue.size) return;
  treesScheduled = true;
  const grow = (deadline?: IdleDeadline) => {
    for (const g of treeQueue) {
      if (deadline && deadline.timeRemaining() < 4) break;
      treeQueue.delete(g);
      // indirect: the tree keeps its own triangle order and leaves the index
      // as built, which the part callouts read (ui/configurator/callouts.ts)
      if (!g.boundsTree && g.index)
        computeBoundsTree.call(g, { indirect: true });
      if (!deadline) break;
    }
    if (treeQueue.size) whenIdle(grow);
    else treesScheduled = false;
  };
  whenIdle(grow);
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
          raycast={noRaycast}
        >
          <cylinderGeometry args={[0.55, 0.55, len, 6, 1, true]} />
          <meshBasicMaterial color={emitter.color} toneMapped={false} />
        </mesh>
        <mesh
          position={[len / 2, 0, 0]}
          rotation={[0, 0, -Math.PI / 2]}
          raycast={noRaycast}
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
          raycast={noRaycast}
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

function PartView({
  part,
  live,
  hover,
}: {
  part: PartInstance;
  /** False while the model is being prepared out of sight: no animation yet. */
  live: boolean;
  /** Attach hover handlers (fine pointers only). */
  hover: boolean;
}) {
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
  const liveRef = useRef(live);
  liveRef.current = live;

  useFrame((_, dt) => {
    const g = group.current;
    if (!g) return;
    // dimmed while the halves split, glass in the x-ray view, else its own
    applyLook(g, part);
    // out of sight while its shaders compile: start the settle when it is shown
    if (!liveRef.current) {
      settle.current = 1;
      placed.current = false;
      return;
    }
    const t = useStore.getState().explode;
    settle.current = THREE.MathUtils.damp(settle.current, 0, 5, dt);
    const k = t + settle.current * 0.14;
    // the studio explode: halves split, then parts slide out, then the rest
    const off = explodeOffset(part, k);
    const tx = part.at[0] + off[0];
    const ty = part.at[1] + off[1];
    const tz = part.at[2] + off[2];
    if (!placed.current) {
      g.position.set(tx, ty, tz);
      placed.current = true;
      keepAwake();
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
    bridge.anchorsVersion += 1;
    return () => {
      if (bridge.anchors.get(part.key)?.group === g) {
        bridge.anchors.delete(part.key);
        bridge.anchorsVersion += 1;
      }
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
  const inert = ghost || hidden;

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: a three.js object, not a DOM element; the parts list is the accessible way to select a part
    <group
      ref={group}
      rotation={[((part.roll ?? 0) * Math.PI) / 180, 0, 0]}
      visible={!hidden}
      onPointerOver={inert || !hover ? undefined : onOver}
      onPointerOut={inert || !hover ? undefined : onOut}
      onClick={inert ? undefined : onClick}
      onDoubleClick={inert ? undefined : onDouble}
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
          raycast={inert ? noRaycast : acceleratedRaycast}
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
 * Tone mapping: AgX, for the dark studio look. Khronos PBR Neutral was made
 * for product rendering (base colours below the shoulder come through
 * unchanged), but in the dark studio it crushed the darks. AgX keeps the
 * shadows, at the cost of slightly greyer blacks and less saturated coloured
 * coatings. ACES lifted contrast but crushed black-on-black detail and pushed
 * the coloured coatings towards orange. (The composed path applies the same
 * curve as an effect, see effects.tsx; there the backdrop is drawn through
 * the curve's inverse, see `studioBackdrop`.)
 */
const TONE = THREE.AgXToneMapping;
const EXPOSURE = 1;
/** Overall light level of the studio (environment and overhead light). */
const STUDIO_LEVEL = 1.6;

/**
 * Prefiltered environment size per tier: 512 keeps streaks on polished steel
 * crisp on a large screen; on a phone's few hundred CSS pixels 256 looks the
 * same and prefilters in a quarter of the time.
 */
const ENV_SIZE: Record<Quality, number> = {
  high: 512,
  balanced: 256,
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
  const view = useThree((s) => s.size);
  const quality = useStore((s) => s.quality);
  const size = ENV_SIZE[quality];
  const shadows = quality !== "lite";
  const shadowRes = quality === "high" ? 2048 : 1024;
  // the backdrop is drawn for the viewport's shape: again when that changes by a twentieth
  const aspect = Math.round((view.width / Math.max(1, view.height)) * 20);
  // tiers with post-processing tone map the backdrop too
  const composed = quality !== "lite";

  // biome-ignore lint/correctness/useExhaustiveDependencies: redrawn when the aspect changes, not on every resize
  useEffect(() => {
    scene.background = studioBackdrop(view.width, view.height, composed);
    return () => {
      scene.background = null;
    };
  }, [scene, aspect, composed]);

  useEffect(() => {
    const target = buildStudioEnvironment(gl, size);
    scene.environment = target.texture;
    // the studio's overall level; exposure stays at 1 so the backdrop (which
    // is not tone mapped on the plain path) matches on every tier
    scene.environmentIntensity = STUDIO_LEVEL;
    requestFrame();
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
  const get = useThree((s) => s.get);
  const waiting = useRef<
    { resolve(url: string | null): void; maxWidth?: number }[]
  >([]);
  useEffect(() => {
    bridge.capture = (maxWidth) =>
      new Promise((resolve) => {
        waiting.current.push({ resolve, maxWidth });
        // the picture is taken from the next drawn frame; a paused loop (a
        // dialog over the stage, such as the screenshot dialog) draws one now
        if (get().frameloop === "never")
          advance(performance.now(), true, get());
        else keepAwake();
      });
    return () => {
      for (const w of waiting.current.splice(0)) w.resolve(null);
      bridge.capture = async () => null;
    };
  }, [get]);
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

/* ------------------------------------------------------------------ */
/* drawing only when it shows                                          */
/* ------------------------------------------------------------------ */

/** How long nothing has to happen before drawing stops. */
const IDLE_MS = 2000;

/** Points across the canvas (fractions of its box) that a cover must hide. */
const PROBES = [
  [0.5, 0.5],
  [0.2, 0.2],
  [0.8, 0.2],
  [0.2, 0.8],
  [0.8, 0.8],
] as const;

/**
 * True when a fixed layer from outside the stage (a full-screen sheet, a modal
 * dialog and its backdrop) is on top of the canvas at every probe point.
 * Things laid over the stage itself (labels, markers, toolbars) never count,
 * and neither does a menu or a toast covering only part of it.
 */
function coveredByInterface(canvas: HTMLCanvasElement): boolean {
  const r = canvas.getBoundingClientRect();
  if (r.width < 2 || r.height < 2) return false;
  for (const [fx, fy] of PROBES) {
    const x = r.left + r.width * fx;
    const y = r.top + r.height * fy;
    if (x < 0 || y < 0 || x >= window.innerWidth || y >= window.innerHeight)
      return false;
    let el = document.elementFromPoint(x, y);
    let fixed = false;
    while (el && !el.contains(canvas)) {
      if (getComputedStyle(el).position === "fixed") {
        fixed = true;
        break;
      }
      el = el.parentElement;
    }
    if (!fixed) return false;
  }
  return true;
}

/**
 * Stops the render loop while nothing moves and restarts it on demand (see
 * `awake.ts`), and stops it altogether while the canvas cannot be seen: off
 * screen, under a full-screen sheet or dialog, or while shaders compile.
 *
 * It wakes on input over the model, on store changes that start motion (a
 * part swap, the explode slider, a camera view, the turntable), on resize and
 * on `keepAwake()`. Store changes that only need a new picture (selection,
 * labels, a finish) draw one frame. Typing, tapping menus and anything else
 * that leaves the scene alone draws nothing. While the camera is moving it
 * never sleeps, so the turntable spin and eased camera moves are unaffected.
 */
function IdleSleep() {
  const gl = useThree((s) => s.gl);
  const setFrameloop = useThree((s) => s.setFrameloop);
  const invalidate = useThree((s) => s.invalidate);
  const asleep = useRef(false);
  const seen = useRef(new THREE.Matrix4());

  useEffect(() => {
    const el = gl.domElement;
    let paused = false;
    let offscreen = false;
    let covered = false;
    const update = () => {
      const stop = offscreen || covered || framesHeld();
      if (stop === paused) return;
      paused = stop;
      if (stop) {
        setFrameloop("never");
      } else {
        // restarting the loop also restarts its clock, so the first frame
        // after a long rest does not arrive with a huge time step
        asleep.current = false;
        setFrameloop("always");
        keepAwake();
      }
    };
    setWakeHandler(() => {
      if (paused || !asleep.current) return;
      asleep.current = false;
      setFrameloop("always");
      invalidate();
    });
    setFrameHandler(() => {
      if (!paused) invalidate();
    });
    setHoldHandler(update);
    keepAwake();

    const poke = () => keepAwake();
    const passive = { passive: true, capture: true } as const;
    const onModel = [
      "pointerdown",
      "pointermove",
      "pointerup",
      "wheel",
      "touchstart",
      "touchmove",
    ] as const;
    for (const e of onModel) el.addEventListener(e, poke, passive);
    window.addEventListener("resize", poke);
    const onVisible = () => {
      if (!document.hidden) requestFrame();
    };
    document.addEventListener("visibilitychange", onVisible);

    // only what changes the picture wakes the loop
    const unsubscribe = useStore.subscribe((s, p) => {
      if (
        s.assembly !== p.assembly ||
        s.preview !== p.preview ||
        s.def !== p.def ||
        s.explode !== p.explode ||
        s.view !== p.view ||
        s.focus !== p.focus ||
        s.spin !== p.spin ||
        s.xray !== p.xray
      ) {
        keepAwake();
      } else if (
        s.selected !== p.selected ||
        s.hovered !== p.hovered ||
        s.isolate !== p.isolate ||
        s.hidden !== p.hidden ||
        s.labels !== p.labels ||
        s.markers !== p.markers ||
        s.beams !== p.beams ||
        s.quality !== p.quality ||
        s.openSlot !== p.openSlot ||
        s.status !== p.status ||
        // the part callouts wait for the explode animation to finish
        s.explodePlaying !== p.explodePlaying
      ) {
        requestFrame();
      }
    });

    // off screen (the landing page scrolled past the hero)
    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver((entries) => {
        offscreen = !entries.some((e) => e.isIntersecting);
        update();
      });
      io.observe(el);
    }

    // under a sheet or dialog: checked when the page's layers change
    let timer = 0;
    const check = () => {
      timer = 0;
      covered = coveredByInterface(el);
      update();
    };
    const soon = () => {
      if (!timer) timer = window.setTimeout(check, 120);
    };
    const mo =
      typeof MutationObserver !== "undefined"
        ? new MutationObserver(soon)
        : null;
    mo?.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: [
        "aria-hidden",
        "aria-modal",
        "data-state",
        "inert",
        "open",
      ],
    });
    window.addEventListener("resize", soon);
    document.addEventListener("transitionend", soon, true);
    document.addEventListener("animationend", soon, true);
    soon();

    return () => {
      setWakeHandler(null);
      setFrameHandler(null);
      setHoldHandler(null);
      for (const e of onModel) el.removeEventListener(e, poke, passive);
      window.removeEventListener("resize", poke);
      document.removeEventListener("visibilitychange", onVisible);
      unsubscribe();
      io?.disconnect();
      mo?.disconnect();
      window.clearTimeout(timer);
      window.removeEventListener("resize", soon);
      document.removeEventListener("transitionend", soon, true);
      document.removeEventListener("animationend", soon, true);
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

/* ------------------------------------------------------------------ */
/* preparing the model before it is shown                              */
/* ------------------------------------------------------------------ */

/** The composer needs float colour buffers; without them the plain path is used. */
function useCanCompose(): boolean {
  const gl = useThree((s) => s.gl);
  return useMemo(
    () =>
      gl.capabilities.isWebGL2 && gl.extensions.has("EXT_color_buffer_float"),
    [gl]
  );
}

type EffectsComponent = ComponentType<{ high: boolean }>;
let effects: EffectsComponent | null = null;
let effectsLoading: Promise<EffectsComponent> | null = null;
function loadEffects(): Promise<EffectsComponent> {
  effectsLoading ??= import("./effects").then((m) => {
    effects = m.default;
    return m.default;
  });
  return effectsLoading;
}

/**
 * The post-processing module, fetched once the first frame is on screen
 * (it is a quarter of a megabyte and nothing needs it before that). Returns
 * the component (null until it has loaded) and whether the composed path is
 * in use at all: not on tiers that draw without it, and not if it could not
 * be fetched (offline), when the plain path carries on alone.
 */
function useEffectsModule(
  wanted: boolean,
  drawn: boolean
): [EffectsComponent | null, boolean] {
  // a function as useState's initial value would be called as an initializer,
  // so the loaded component is wrapped: () => effects, not effects
  const [fx, setFx] = useState<EffectsComponent | null>(() => effects);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!wanted || !drawn || fx || failed) return;
    let alive = true;
    loadEffects().then(
      (m) => alive && setFx(() => m),
      () => {
        effectsLoading = null;
        if (alive) setFailed(true);
      }
    );
    return () => {
      alive = false;
    };
  }, [wanted, drawn, fx, failed]);
  const using = wanted && !failed;
  return [using ? fx : null, using];
}

const pause = (ms: number) =>
  new Promise<void>((resolve) => window.setTimeout(resolve, ms));

/**
 * Programs are compiled for where they draw: the composer draws into a float
 * target (no tone curve, linear output), the plain path to the canvas. This
 * stands in for the composer's target while compiling.
 */
const probeTargets = new WeakMap<
  THREE.WebGLRenderer,
  THREE.WebGLRenderTarget
>();
function probeTarget(gl: THREE.WebGLRenderer): THREE.WebGLRenderTarget {
  let t = probeTargets.get(gl);
  if (!t) {
    t = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType });
    probeTargets.set(gl, t);
  }
  return t;
}

/**
 * Compile every shader the model needs without drawing it. With
 * KHR_parallel_shader_compile (current desktop and phone browsers) the driver
 * compiles them on its own threads and the page stays responsive; the first
 * frame that uses them then costs nothing extra. Without it, asking whether a
 * program is ready blocks until it is linked, so each is asked in its own
 * task: input is still handled between programs rather than after all of
 * them.
 */
function precompile(
  gl: THREE.WebGLRenderer,
  model: THREE.Object3D,
  camera: THREE.Camera,
  scene: THREE.Scene,
  composed: boolean
): Promise<void> {
  const before = gl.getRenderTarget();
  let pending: THREE.Material[] = [];
  try {
    if (composed) gl.setRenderTarget(probeTarget(gl));
    pending = [...gl.compile(model, camera, scene)];
  } catch {
    // a lost context: the first frame compiles instead
  } finally {
    gl.setRenderTarget(before);
  }
  const ready = new Promise<void>((resolve) => {
    const step = () => {
      const until = performance.now() + 8;
      while (pending.length) {
        const props = gl.properties.get(pending[0]) as {
          currentProgram?: { isReady(): boolean };
        };
        if (props.currentProgram && !props.currentProgram.isReady()) break;
        pending.shift();
        if (performance.now() > until) break;
      }
      if (pending.length) window.setTimeout(step, 10);
      else resolve();
    };
    window.setTimeout(step, 10);
  });
  // never wait on a driver that does not answer
  return Promise.race([ready, pause(6000)]);
}

/** Materials whose shaders have been compiled for the current tier. */
let compiled = new WeakSet<THREE.Material>();
let compiledFor = "";

/** Longest the first view of a platform waits for its surface maps. */
const MAPS_WAIT_MS = 1200;
/** Longest a part or finish swap holds the old picture for new maps. */
const SWAP_MAPS_WAIT_MS = 700;

function Scene() {
  const def = useStore((s) => s.def);
  const parts = useStore((s) => selectShown(s).assembly.parts);
  const quality = useStore((s) => s.quality);
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  const raycaster = useThree((s) => s.raycaster);
  const canCompose = useCanCompose();
  const fine = useFinePointer();
  const [drawn, setDrawn] = useState(false);
  const [fx, wantFx] = useEffectsModule(
    quality !== "lite" && canCompose,
    drawn
  );
  const model = useRef<THREE.Group>(null);
  /** The platform whose model is on show; another one is prepared out of sight. */
  const [shown, setShown] = useState<PlatformId | null>(null);
  const live = !!def && shown === def.id;

  // before any part asks for a material, so each is made for this tier
  setMaterialDetail(quality);

  // the kit builds every triangle with its own corners; share them before upload
  useMemo(() => {
    for (const p of parts) for (const piece of p.geo) weld(piece.geo);
  }, [parts]);

  useFrame(() => {
    if (!drawn) setDrawn(true);
  });
  useEffect(() => {
    if (drawn) prefetchSurfaceMaps();
  }, [drawn]);

  const origin = useMemo(
    () => (def ? platformOrigin(def) : new THREE.Vector3()),
    [def]
  );
  // the floor sits just under whatever is fitted now (a longer magazine lowers it)
  const ground = useMemo(() => {
    if (!def) return null;
    const box = defaultBox(def).clone();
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
    raycaster.firstHitOnly = true;
  }, [raycaster]);

  useEffect(() => {
    bridge.memory = () => ({
      geometries: gl.info.memory.geometries,
      textures: gl.info.memory.textures,
      programs: gl.info.programs?.length ?? 0,
    });
    return () => {
      bridge.memory = () => null;
    };
  }, [gl]);

  // Show a platform only once its shaders are compiled (and, briefly, its
  // surface maps generated), so the first frame of it is the finished look
  // and the page never freezes on a shader compile. Later swaps within the
  // platform hold the last frame while any new shader compiles.
  useLayoutEffect(() => {
    const group = model.current;
    if (!group || !def || !parts.length || !drawn) return;
    // the shaders depend on the path that will draw them
    if (wantFx && !fx) return;
    const tier = `${quality}/${wantFx}`;
    if (tier !== compiledFor) {
      compiled = new WeakSet();
      compiledFor = tier;
    }
    const fresh = new Set<THREE.Material>();
    group.traverse((o) => {
      const m = (o as THREE.Mesh).material;
      if (!m) return;
      for (const one of Array.isArray(m) ? m : [m])
        if (!compiled.has(one)) fresh.add(one);
    });
    if (live && !fresh.size) return;
    let cancelled = false;
    const release = live ? holdFrames() : null;
    const ready = fresh.size
      ? precompile(gl, group, camera, scene, wantFx)
      : Promise.resolve();
    // a new finish (wood, camo) usually brings new maps: wait a moment for
    // them, so the swap shows the finished surface rather than a flat one
    const maps = Promise.race([
      surfaceMapsReady(),
      pause(live ? SWAP_MAPS_WAIT_MS : MAPS_WAIT_MS),
    ]);
    Promise.all([ready, maps]).then(() => {
      for (const m of fresh) compiled.add(m);
      release?.();
      if (cancelled) return;
      if (!live) {
        setShown(def.id);
        markModelDirty();
        keepAwake();
      }
    });
    return () => {
      cancelled = true;
      release?.();
    };
  }, [def, parts, quality, wantFx, fx, drawn, live, gl, camera, scene]);

  // a hover needs fast ray tests; touch screens only cast on a tap
  useEffect(() => {
    if (!live || !fine) return;
    plantTrees(parts.flatMap((p) => p.geo.map((piece) => piece.geo)));
  }, [live, fine, parts]);

  // Geometry handed to a mesh is not freed by React: free the GPU copy of
  // whatever has left the screen (it is uploaded again if it comes back).
  const onScreen = useRef(new Set<THREE.BufferGeometry>());
  useEffect(() => {
    const now = new Set<THREE.BufferGeometry>();
    for (const p of parts) for (const piece of p.geo) now.add(piece.geo);
    for (const g of onScreen.current) if (!now.has(g)) g.dispose();
    onScreen.current = now;
  }, [parts]);
  useEffect(
    () => () => {
      for (const g of onScreen.current) g.dispose();
      onScreen.current = new Set();
    },
    []
  );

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
          (s.isolate && s.selected !== p.selected) ||
          // x-ray glass casts no shadow
          s.xray !== p.xray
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

  const Effects = fx;
  return (
    <>
      <Studio />
      <CachedShadowMaps />
      {def ? (
        <>
          <group
            ref={model}
            scale={S}
            position={[-origin.x * S, -origin.y * S, 0]}
            visible={live}
          >
            {parts.map((p) => (
              <PartView
                key={`${def.id}/${p.key}`}
                part={p}
                live={live}
                hover={fine}
              />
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
      {Effects ? <Effects high={quality === "high"} /> : <PlainRender />}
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
/**
 * Where each tier starts. `balanced` (phones) starts at 1.5: a phone's screen
 * is 2.5 to 3 device pixels per CSS pixel, and drawing 2x costs nearly twice
 * 1.5x for little visible gain at arm's length. The adapter below raises it
 * when the frame rate allows.
 */
const DPR_START: Record<Quality, number> = {
  high: 2,
  balanced: 1.5,
  lite: 1.5,
};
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
          setDpr(DPR_START.balanced);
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
  const [dpr, setDpr] = useState(() => DPR_START[quality]);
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
    setDpr(DPR_START[quality]);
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
