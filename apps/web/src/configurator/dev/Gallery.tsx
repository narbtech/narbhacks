"use client";

/**
 * Development-only contact sheet for accessory models.
 *
 *   /dev/models?set=optics                 every model in a set
 *   /dev/models?set=gadgets&ids=a,b        just these ids
 *   &view=hero|right|left|top|front|rear   camera direction (default hero)
 *   &cols=4                                models per row
 *   &rail=0                                hide the Picatinny stub under each model
 */
import { CameraControls } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import type { AccessoryBuilder, AccessoryModel } from "../geometry/accessories";
import { Kit, type PartGeo, picatinny } from "../geometry/kit";
import { materialFor } from "../materials";
import { Studio } from "../scene/Viewer";
import "../ui/configurator.css";

const SETS: Record<string, () => Promise<Record<string, AccessoryBuilder>>> = {
  optics: () => import("../geometry/optics").then((m) => m.OPTICS),
  gadgets: () => import("../geometry/gadgets").then((m) => m.GADGETS),
  pistolAccessories: () =>
    import("../geometry/pistolAccessories").then((m) => m.PISTOL_ACCESSORIES),
};

const DIRS: Record<string, [number, number]> = {
  hero: [32, 72],
  right: [0, 90],
  left: [180, 90],
  top: [0, 2],
  front: [80, 84],
  rear: [-80, 80],
};

const S = 0.01;
const NO_FINISH = {};

function Model({ geo }: { geo: PartGeo }) {
  return (
    <>
      {geo.map((piece) => (
        <mesh
          key={piece.mat}
          geometry={piece.geo}
          material={materialFor(piece.mat, NO_FINISH)}
        />
      ))}
    </>
  );
}

function Fit({ box, view }: { box: THREE.Box3; view: string }) {
  const controls = useRef<CameraControls>(null);
  const size = useThree((s) => s.size);
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  // biome-ignore lint/correctness/useExhaustiveDependencies: refit when the inputs change
  useEffect(() => {
    const c = controls.current;
    if (!c || box.isEmpty()) return;
    const [az, po] = DIRS[view] ?? DIRS.hero;
    const sphere = box.getBoundingSphere(new THREE.Sphere());
    const half = THREE.MathUtils.degToRad(camera.fov) / 2;
    const fit = Math.min(
      half,
      Math.atan(Math.tan(half) * (size.width / size.height))
    );
    c.setTarget(sphere.center.x, sphere.center.y, sphere.center.z, false);
    c.rotateTo(
      THREE.MathUtils.degToRad(az),
      THREE.MathUtils.degToRad(po),
      false
    );
    c.dollyTo((sphere.radius / Math.sin(fit)) * 0.82, false);
  }, [box, view, size.width, size.height]);
  return <CameraControls ref={controls} makeDefault />;
}

/** Keeps each model's caption pinned under it as the camera moves. */
function Captions({
  anchors,
  nodes,
}: {
  anchors: THREE.Vector3[];
  nodes: React.RefObject<(HTMLDivElement | null)[]>;
}) {
  const v = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ camera, size }) => {
    anchors.forEach((a, i) => {
      const el = nodes.current?.[i];
      if (!el) return;
      v.copy(a).project(camera);
      const x = (v.x * 0.5 + 0.5) * size.width;
      const y = (-v.y * 0.5 + 0.5) * size.height;
      el.style.transform = `translate(${Math.round(x - el.offsetWidth / 2)}px, ${Math.round(y)}px)`;
    });
  });
  return null;
}

export default function Gallery() {
  const [models, setModels] = useState<[string, AccessoryModel][] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const q = useMemo(() => new URLSearchParams(window.location.search), []);
  const set = q.get("set") ?? "optics";
  const view = q.get("view") ?? "hero";
  const cols = Number(q.get("cols") ?? 4);
  const showRail = q.get("rail") !== "0";
  const pitchX = Number(q.get("dx") ?? 230);
  const pitchY = Number(q.get("dy") ?? 170);

  useEffect(() => {
    const load = SETS[set];
    if (!load) {
      setError(`Unknown set "${set}". Try: ${Object.keys(SETS).join(", ")}`);
      return;
    }
    load()
      .then((all) => {
        const want =
          q.get("ids")?.split(",").filter(Boolean) ?? Object.keys(all);
        const out: [string, AccessoryModel][] = [];
        for (const id of want) {
          const build = all[id];
          if (!build) {
            setError(`No model "${id}" in ${set}`);
            continue;
          }
          const t0 = performance.now();
          const model = build();
          const tris = model.geo.reduce(
            (n, p) => n + p.geo.attributes.position.count / 3,
            0
          );
          console.info(
            `[model] ${id}: ${tris} tris, ${(performance.now() - t0).toFixed(0)} ms, span ${model.span}`
          );
          out.push([id, model]);
        }
        setModels(out);
      })
      .catch((e) => setError(String(e)));
  }, [set, q]);

  const rail = useMemo(
    () =>
      new Kit()
        .add("steel", picatinny(-60, 60, 0, { phase: 5, neck: 9 }))
        .build(),
    []
  );

  const box = useMemo(() => {
    const b = new THREE.Box3();
    (models ?? []).forEach(([, m], i) => {
      const ox = (i % cols) * pitchX;
      const oy = -Math.floor(i / cols) * pitchY;
      for (const p of m.geo) {
        p.geo.computeBoundingBox();
        const pb = (p.geo.boundingBox as THREE.Box3).clone();
        pb.translate(new THREE.Vector3(ox, oy, 0));
        b.union(pb);
      }
    });
    b.min.multiplyScalar(S);
    b.max.multiplyScalar(S);
    return b;
  }, [models, cols, pitchX, pitchY]);

  const captions = useRef<(HTMLDivElement | null)[]>([]);
  const anchors = useMemo(
    () =>
      (models ?? []).map(
        (_, i) =>
          new THREE.Vector3(
            (i % cols) * pitchX * S,
            (-Math.floor(i / cols) * pitchY - 24) * S,
            0
          )
      ),
    [models, cols, pitchX, pitchY]
  );

  if (error) return <pre style={{ color: "#f88", padding: 24 }}>{error}</pre>;

  return (
    <div className="ab-root" style={{ display: "block" }}>
      <div className="ab-stage" style={{ position: "absolute", inset: 0 }}>
        <Canvas
          dpr={[1, 2]}
          camera={{ fov: 24, near: 0.05, far: 400 }}
          gl={{ antialias: true, alpha: true }}
        >
          <Studio />
          <group scale={S}>
            {(models ?? []).map(([id, m], i) => (
              <group
                key={id}
                position={[
                  (i % cols) * pitchX,
                  -Math.floor(i / cols) * pitchY,
                  0,
                ]}
              >
                <Model geo={m.geo} />
                {showRail ? <Model geo={rail} /> : null}
              </group>
            ))}
          </group>
          <Fit box={box} view={view} />
          <Captions anchors={anchors} nodes={captions} />
        </Canvas>
        <div className="ab-overlay">
          <div className="ab-labels">
            {(models ?? []).map(([id], i) => (
              <div
                key={id}
                ref={(el) => {
                  captions.current[i] = el;
                }}
                className="ab-tag ab-tag-plain"
              >
                {id}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
