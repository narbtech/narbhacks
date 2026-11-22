"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { bridge } from "../scene/bridge";
import { selectShown, useStore } from "../state/store";

const LABEL_H = 22;
const LABEL_LIFT = 16;
const projected = new THREE.Vector3();

/**
 * Name tags for parts. Every tag is placed each frame; where two would
 * overlap, the larger part (or the selected one) keeps its tag and the other
 * is hidden until there is room.
 */
export function PartLabels() {
  const parts = useStore((s) => selectShown(s).assembly.parts);
  const selected = useStore((s) => s.selected);
  const nodes = useRef(new Map<string, HTMLDivElement>());

  useEffect(() => {
    const place = () => {
      const { camera, width, height, anchors } = bridge;
      if (!camera) return;
      const st = useStore.getState();
      const order = parts
        .map((p) => p.key)
        .sort(
          (a, b) => (anchors.get(b)?.size ?? 0) - (anchors.get(a)?.size ?? 0)
        );
      if (st.selected && order.indexOf(st.selected) > 0) {
        order.splice(order.indexOf(st.selected), 1);
        order.unshift(st.selected);
      }
      const taken: number[][] = [];
      for (const key of order) {
        const el = nodes.current.get(key);
        if (!el) continue;
        const a = anchors.get(key);
        const wanted =
          !!a &&
          (st.labels || st.selected === key) &&
          !st.hidden[key] &&
          !(st.isolate && st.selected !== null && st.selected !== key);
        if (!wanted || !a) {
          el.style.opacity = "0";
          continue;
        }
        projected.copy(a.local);
        a.group.localToWorld(projected).project(camera);
        const x = (projected.x * 0.5 + 0.5) * width;
        const y = (-projected.y * 0.5 + 0.5) * height;
        const w = el.offsetWidth;
        const box = [
          x - w / 2,
          y - LABEL_LIFT - LABEL_H,
          x + w / 2,
          y - LABEL_LIFT,
        ];
        const offscreen =
          projected.z > 1 ||
          box[2] < 0 ||
          box[0] > width ||
          box[3] < 0 ||
          box[1] > height;
        const clash =
          st.selected !== key &&
          taken.some(
            (t) =>
              box[0] < t[2] + 4 &&
              box[2] > t[0] - 4 &&
              box[1] < t[3] + 3 &&
              box[3] > t[1] - 3
          );
        if (offscreen || clash) {
          el.style.opacity = "0";
          continue;
        }
        taken.push(box);
        el.style.opacity = "1";
        el.style.transform = `translate(${Math.round(box[0])}px, ${Math.round(box[1])}px)`;
      }
    };
    bridge.onFrame = place;
    return () => {
      if (bridge.onFrame === place) bridge.onFrame = null;
    };
  }, [parts]);

  return (
    <div className="ab-labels" aria-hidden="true">
      {parts.map((p) => (
        <div
          key={p.key}
          ref={(el) => {
            if (el) nodes.current.set(p.key, el);
            else nodes.current.delete(p.key);
          }}
          className={`ab-tag${selected === p.key ? " ab-tag-on" : ""}`}
          style={{ opacity: 0 }}
        >
          {p.name}
        </div>
      ))}
    </div>
  );
}
