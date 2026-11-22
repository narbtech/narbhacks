"use client";

/**
 * Renders a licensed GLB in place of a procedural placeholder.
 *
 * fetch -> validateGlb -> (no errors) GLTFLoader -> scaled/rotated/offset group
 * in the app's millimetre space. Any failure renders nothing and reports
 * "failed", so the caller keeps showing the procedural part.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import type * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { type AssetRecord, assetFor } from "./manifest";
import { validateGlb } from "./validate";

export type GlbStatus = "loading" | "ready" | "failed";

const cache = new Map<string, Promise<THREE.Group>>();

function loadScene(record: AssetRecord): Promise<THREE.Group> {
  let p = cache.get(record.url);
  if (!p) {
    p = (async () => {
      const res = await fetch(record.url);
      if (!res.ok) throw new Error(`HTTP ${res.status} fetching ${record.url}`);
      const buf = await res.arrayBuffer();
      const report = validateGlb(buf, record);
      if (!report.ok) {
        throw new Error(
          report.issues
            .filter((i) => i.severity === "error")
            .map((i) => `${i.code}: ${i.message}`)
            .join("; ")
        );
      }
      const gltf = await new GLTFLoader().parseAsync(buf, "");
      gltf.scene.traverse((o) => {
        if ((o as THREE.Mesh).isMesh) {
          o.castShadow = true;
          o.receiveShadow = true;
        }
      });
      return gltf.scene;
    })();
    p.catch(() => cache.delete(record.url));
    cache.set(record.url, p);
  }
  return p;
}

const D2R = Math.PI / 180;

export function GlbPart({
  record,
  onStatus,
}: {
  record: AssetRecord;
  onStatus?: (s: GlbStatus, detail?: string) => void;
}) {
  const [scene, setScene] = useState<THREE.Object3D | null>(null);
  const cb = useRef(onStatus);
  cb.current = onStatus;

  useEffect(() => {
    let live = true;
    setScene(null);
    cb.current?.("loading");
    loadScene(record).then(
      (s) => {
        if (!live) return;
        setScene(s.clone(true));
        cb.current?.("ready");
      },
      (e: unknown) => {
        if (live)
          cb.current?.("failed", e instanceof Error ? e.message : String(e));
      }
    );
    return () => {
      live = false;
    };
  }, [record]);

  if (!scene) return null;
  const [rx, ry, rz] = record.rotate;
  return (
    <group
      position={record.offsetMm}
      rotation={[rx * D2R, ry * D2R, rz * D2R]}
      scale={record.scaleMm}
    >
      <primitive object={scene} />
    </group>
  );
}

/** The registered GLB record for a product, or undefined to keep the procedural part. */
export function useAssetFor(
  productId: string | undefined
): AssetRecord | undefined {
  return useMemo(
    () => (productId ? assetFor(productId) : undefined),
    [productId]
  );
}
