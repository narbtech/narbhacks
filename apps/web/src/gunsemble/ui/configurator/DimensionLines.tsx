"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { dimensionsOf } from "../../catalog/dimensions";
import { keepAwake, requestFrame } from "../../scene/awake";
import { partBox } from "../../scene/boxes";
import { bridge } from "../../scene/bridge";
import { selectActive, useProfile } from "../../state/profile";
import { isMeasured, sizeReport } from "../../state/sizing";
import { selectShown, useStore } from "../../state/store";
import { type Area, buildDimLines, clampLabel } from "./dimensionLineMath";
import { usePageUi } from "./uiState";

/** Callbacks run at the end of every `bridge.onFrame`, so overlays share the one slot. */
export const frameHooks = new Set<() => void>();

/** Whether the model on screen is sized, and if the toggle can work, why not. */
export function useDimensionLinesAvailable(): { ok: boolean; reason: string } {
  const def = useStore((s) => s.def);
  const firearmId = useStore((s) => s.build?.firearmId ?? null);
  if (!def || !firearmId)
    return { ok: false, reason: "Choose a firearm to see its dimensions." };
  const r = sizeReport(def, firearmId);
  if (!r.applied || !r.fit)
    return {
      ok: false,
      reason:
        "This model is not sized to published dimensions, so lines would not be true.",
    };
  const f = r.fit;
  if (f.length !== "overall" && !f.height && !f.width)
    return {
      ok: false,
      reason: "No overall length, height or width was matched for this model.",
    };
  return { ok: true, reason: "" };
}

const NS = "http://www.w3.org/2000/svg";
const KINDS = ["length", "height", "width"] as const;

/** Classic dimension lines over the model: the maker's stated figures, placed on the sized model. */
export function DimensionLines() {
  const on = usePageUi((s) => s.showDimensions);
  const units = useProfile((s) => selectActive(s)?.prefs.units) ?? "imperial";
  const def = useStore((s) => s.def);
  const firearmId = useStore((s) => s.build?.firearmId ?? null);
  const parts = useStore((s) => selectShown(s).assembly.parts);
  const root = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const pills = useRef(new Map<string, HTMLDivElement>());

  const model = useMemo(() => {
    if (!def || !firearmId) return null;
    const rep = sizeReport(def, firearmId);
    const dims = dimensionsOf(firearmId);
    if (!rep.applied || !rep.fit || !dims) return null;
    const box = new THREE.Box3();
    const one = new THREE.Box3();
    for (const p of parts)
      if (isMeasured(p, rep.fit.stock)) box.union(partBox(p, 0, one));
    if (box.isEmpty()) return null;
    return {
      fit: rep.fit,
      box: {
        min: [box.min.x, box.min.y, box.min.z] as const,
        max: [box.max.x, box.max.y, box.max.z] as const,
      },
      stated: {
        lengthIn: dims.overallLengthIn ?? null,
        lengthMaxIn: dims.overallLengthMaxIn ?? null,
        heightIn: dims.heightIn ?? null,
        widthIn: dims.widthIn ?? null,
      },
    };
  }, [def, firearmId, parts]);

  useEffect(() => {
    const el = root.current;
    const g = svg.current;
    if (!el || !g) return;
    const paths = new Map<string, SVGPathElement>();
    for (const k of KINDS) {
      const path = document.createElementNS(NS, "path");
      path.setAttribute("fill", "none");
      path.setAttribute("stroke", "var(--color-accent)");
      path.setAttribute("stroke-opacity", "0.8");
      path.setAttribute("stroke-width", "1.5");
      path.setAttribute("stroke-linecap", "round");
      g.appendChild(path);
      paths.set(k, path);
    }
    // Pill sizes come from the browser after its own layout; reading them in
    // the frame, between the writes below, would force a layout each time.
    const sizes = new Map<Element, { w: number; h: number }>();
    const ro =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver((entries) => {
            for (const e of entries) {
              const b = e.borderBoxSize?.[0];
              const t = e.target as HTMLElement;
              sizes.set(t, {
                w: b?.inlineSize ?? t.offsetWidth,
                h: b?.blockSize ?? t.offsetHeight,
              });
            }
            // a label changed size (new text): place it again
            requestFrame();
          });
    for (const pill of pills.current.values()) ro?.observe(pill);
    const place = () => {
      const hideAll = () => {
        el.style.visibility = "hidden";
      };
      if (!on || !model || !bridge.camera) return hideAll();
      const { width, height, insets } = bridge;
      if (useStore.getState().explode > 0.02) return hideAll();
      // a sheet covering most of the screen leaves no room for lines
      if (insets.bottom > height * 0.55 || insets.right > width * 0.6)
        return hideAll();
      const view = useStore.getState().view.name;
      // a line that lies along the view direction reads as a stub, so leave it out
      const lines = buildDimLines({
        box: model.box,
        fit: model.fit,
        stated: model.stated,
        units,
        project: (p) => bridge.project(p),
        showWidth: view === "top" || view === "front",
      }).filter(
        (l) =>
          !(l.kind === "height" && view === "top") &&
          !(l.kind === "length" && view === "front")
      );
      const phone = width < 640;
      const area: Area = {
        left: insets.left + 8,
        top: insets.top + 4,
        right: width - insets.right - (phone ? 56 : 8),
        bottom: height - insets.bottom - 4,
      };
      el.style.visibility = "visible";
      for (const k of KINDS) {
        const line = lines.find((l) => l.kind === k);
        const path = paths.get(k);
        const pill = pills.current.get(k);
        if (!path || !pill) continue;
        if (!line) {
          path.setAttribute("d", "");
          pill.style.visibility = "hidden";
          continue;
        }
        const [a1, a2, b1, b2] = line.ticks;
        path.setAttribute(
          "d",
          `M${line.a.x.toFixed(1)} ${line.a.y.toFixed(1)}L${line.b.x.toFixed(1)} ${line.b.y.toFixed(1)}M${a1.x.toFixed(1)} ${a1.y.toFixed(1)}L${a2.x.toFixed(1)} ${a2.y.toFixed(1)}M${b1.x.toFixed(1)} ${b1.y.toFixed(1)}L${b2.x.toFixed(1)} ${b2.y.toFixed(1)}`
        );
        if (pill.textContent !== line.label) pill.textContent = line.label;
        // until the browser has measured new text, a typical pill
        const { w, h } = sizes.get(pill) ?? { w: 84, h: 22 };
        const c = clampLabel(line.mid, w, h, area);
        pill.style.visibility = "visible";
        pill.style.transform = `translate(${Math.round(c.x - w / 2)}px, ${Math.round(c.y - h / 2)}px)`;
      }
    };
    frameHooks.add(place);
    const redo = () => keepAwake();
    window.addEventListener("resize", redo);
    keepAwake();
    return () => {
      frameHooks.delete(place);
      ro?.disconnect();
      window.removeEventListener("resize", redo);
      for (const p of paths.values()) p.remove();
      keepAwake();
    };
  }, [on, model, units]);

  return (
    <div
      ref={root}
      aria-hidden="true"
      data-dimension-lines=""
      className="pointer-events-none absolute inset-0 overflow-hidden"
      style={{ visibility: "hidden" }}
    >
      <svg ref={svg} className="absolute inset-0 h-full w-full" />
      {KINDS.map((k) => (
        <div
          key={k}
          ref={(el) => {
            if (el) pills.current.set(k, el);
            else pills.current.delete(k);
          }}
          className="gs-num absolute left-0 top-0 whitespace-nowrap rounded-md border border-accent/40 bg-ink-900/90 px-2 py-0.5 font-display text-xs font-medium text-fog-50"
          style={{ visibility: "hidden" }}
        />
      ))}
    </div>
  );
}
