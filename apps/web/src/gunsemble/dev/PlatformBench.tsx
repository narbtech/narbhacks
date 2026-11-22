"use client";

/**
 * Development-only bench for one platform: the 3D viewer with nothing around
 * it, for building and checking models.
 *
 *   /dev/platform?id=ak              bare platform, default build
 *   /dev/platform?build=<code>       any share code (e.g. ar15;optic=op-acog)
 *
 * Drive it from the console or a test script through `window.__gunsemble`
 * (the store): getState().setView("right"), setExplode(1), setPick(slot, id),
 * toggle("labels"), toggle("beams").
 */
import { useEffect } from "react";
import { isPlatformId } from "../platforms";
import Viewer from "../scene/Viewer";
import { useStore } from "../state/store";
import { PartLabels } from "../ui/PartLabels";
import "./bench.css";

export default function PlatformBench() {
  const status = useStore((s) => s.status);
  const error = useStore((s) => s.error);
  const def = useStore((s) => s.def);
  const parts = useStore((s) => s.assembly.parts.length);
  const explode = useStore((s) => s.explode);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const id = q.get("id") ?? "ar15";
    const code = q.get("build") ?? (isPlatformId(id) ? id : null);
    if (!code) {
      useStore.setState({ status: "error", error: `Unknown platform "${id}"` });
      return;
    }
    // a bare platform id is itself a valid build code (the default build)
    useStore
      .getState()
      .openCode(code)
      .then(() => {
        const s = useStore.getState();
        if (s.status === "loading" || (s.status === "ready" && s.build)) return;
        if (s.status !== "error") {
          useStore.setState({
            status: "error",
            error: `Could not read build "${code}"`,
          });
        }
      });
  }, []);

  return (
    <div className="ab-root" style={{ display: "block" }}>
      <div className="ab-stage" style={{ position: "absolute", inset: 0 }}>
        <Viewer />
        <div className="ab-overlay">
          <PartLabels />
          <div className="ab-caption">
            <p className="ab-kicker ab-kicker-accent">Platform bench</p>
            <p className="ab-caption-title">
              {status === "error"
                ? "Failed to load"
                : def
                  ? def.name
                  : "Loading"}
            </p>
            <p className="ab-caption-sub" data-testid="bench-status">
              {status === "error"
                ? error
                : `${parts} parts · ${Math.round(explode * 100)}% exploded`}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
