"use client";

import "@/gunsemble/styles/gunsemble.css";
import { OrbitControls } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { notFound } from "next/navigation";
import { useEffect, useState } from "react";
import { GlbPart, type GlbStatus } from "@/gunsemble/assets/GlbPart";
import { ASSETS, type AssetRecord } from "@/gunsemble/assets/manifest";
import { type GlbReport, validateGlb } from "@/gunsemble/assets/validate";

type Row = { report?: GlbReport; error?: string };

function useReports() {
  const [rows, setRows] = useState<Record<string, Row>>({});
  useEffect(() => {
    for (const a of ASSETS) {
      fetch(a.url)
        .then((r) => {
          if (!r.ok) throw new Error(`HTTP ${r.status}`);
          return r.arrayBuffer();
        })
        .then((b) =>
          setRows((s) => ({ ...s, [a.id]: { report: validateGlb(b, a) } }))
        )
        .catch((e) => setRows((s) => ({ ...s, [a.id]: { error: String(e) } })));
    }
  }, []);
  return rows;
}

function Card({ a, row }: { a: AssetRecord; row?: Row }) {
  const r = row?.report;
  return (
    <section className="rounded border border-white/15 p-3 text-sm space-y-1">
      <h2 className="font-semibold">
        {a.id} <span className="opacity-60">for product "{a.productId}"</span>
      </h2>
      <div>
        Fidelity: <b>{a.fidelity}</b> | Licence: {a.license.name}
        {a.license.spdx ? ` (${a.license.spdx})` : ""} | Grant:{" "}
        {a.license.grant} | Holder: {a.license.holder}
      </div>
      <div className="opacity-70">Source: {a.source}</div>
      <div className="opacity-70">
        {a.url} | scale {a.scaleMm} mm/unit | rotate {a.rotate.join(",")} |
        offset {a.offsetMm.join(",")} | budget {a.maxTriangles} tris
      </div>
      {row?.error && (
        <div className="text-red-400">Fetch failed: {row.error}</div>
      )}
      {!row && <div className="opacity-60">Validating...</div>}
      {r && (
        <>
          <div>
            Validation:{" "}
            <b className={r.ok ? "text-green-400" : "text-red-400"}>
              {r.ok ? "OK" : "FAILED"}
            </b>
          </div>
          <div className="font-mono text-xs">
            {r.stats.triangles} tris, {r.stats.meshes} meshes,{" "}
            {r.stats.materials} materials, {r.stats.textures} textures,{" "}
            {(r.stats.bytes / 1024).toFixed(1)} KB
            {r.stats.generator ? `, ${r.stats.generator}` : ""}
            <br />
            bounds{" "}
            {r.stats.bounds
              ? `min [${r.stats.bounds.min.map((v) => v.toFixed(4)).join(", ")}] max [${r.stats.bounds.max.map((v) => v.toFixed(4)).join(", ")}]`
              : "none"}
          </div>
          {r.issues.length === 0 ? (
            <div className="opacity-60">No issues.</div>
          ) : (
            <ul className="list-disc pl-5">
              {r.issues.map((i) => (
                <li
                  key={i.code + i.message}
                  className={
                    i.severity === "error" ? "text-red-400" : "text-amber-300"
                  }
                >
                  [{i.severity}] {i.code}: {i.message}
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  );
}

export default function AssetsDevPage() {
  if (process.env.NODE_ENV === "production") notFound();
  const rows = useReports();
  const [status, setStatus] = useState<{ s: GlbStatus; d?: string }>({
    s: "loading",
  });
  const sample = ASSETS[0];
  return (
    <div className="gs-root min-h-dvh">
      <main className="mx-auto max-w-4xl space-y-4 p-4">
        <h1 className="text-lg font-semibold">GLB assets</h1>
        {ASSETS.map((a) => (
          <Card key={a.id} a={a} row={rows[a.id]} />
        ))}
        <div>
          GlbPart status: <b data-testid="glb-status">{status.s}</b>
          {status.d ? ` (${status.d})` : ""}
        </div>
        <div className="h-96 rounded border border-white/15">
          <Canvas
            camera={{ position: [90, 70, 110], fov: 35, near: 1, far: 2000 }}
          >
            <color attach="background" args={["#14161a"]} />
            <ambientLight intensity={0.8} />
            <directionalLight position={[100, 200, 120]} intensity={2.5} />
            <directionalLight position={[-120, 60, -80]} intensity={1} />
            <gridHelper args={[200, 20]} position={[0, -11, 0]} />
            {sample && (
              <GlbPart
                record={sample}
                onStatus={(s, d) => setStatus({ s, d })}
              />
            )}
            <OrbitControls target={[0, 25, 0]} makeDefault />
          </Canvas>
        </div>
      </main>
    </div>
  );
}
