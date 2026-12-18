"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { partTitle } from "../../catalog/title";
import { requestFrame } from "../../scene/awake";
import { bridge } from "../../scene/bridge";
import {
  type ConfiguratorState,
  selectShown,
  useStore,
} from "../../state/store";
import type { PartInstance, SlotDef } from "../../types";
import { cn } from "../kit/cn";
import { focusSlot } from "./actions";
import { DimensionLines, frameHooks } from "./DimensionLines";

const LABEL_H = 22;
const LABEL_LIFT = 16;
const MARKER = 40;
const MARKER_GAP = 24;
const NO_SLOTS: SlotDef[] = [];

/**
 * Things pinned to the model: part name tags (the selected one always, every
 * one when labels are on, decluttered the way the dev bench does it) and one
 * marker per slot that opens the slot in the loadout. Both are placed in the
 * one `bridge.onFrame` callback, in step with the render loop.
 */
export function SceneOverlay() {
  const parts = useStore((s) => selectShown(s).assembly.parts);
  const slots = useStore((s) => s.def?.slots ?? NO_SLOTS);
  const selected = useStore((s) => s.selected);
  const openSlot = useStore((s) => s.openSlot);
  const picks = useStore((s) => s.build?.picks);
  const tags = useRef(new Map<string, HTMLDivElement>());
  const markers = useRef(new Map<string, HTMLButtonElement>());
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const v = new THREE.Vector3();
    const hide = (el: HTMLElement) => {
      el.style.opacity = "0";
      el.style.visibility = "hidden";
    };
    const show = (el: HTMLElement, x: number, y: number) => {
      el.style.opacity = "1";
      el.style.visibility = "visible";
      el.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
    };

    // Sizes are read by the browser after its own layout (ResizeObserver),
    // never in the frame loop, where reading one between the style writes
    // above would force a layout per label.
    const host = root.current;
    const widths = new Map<Element, number>();
    const clearEls = new Set<Element>();
    let clearRects: number[][] = [];
    const measureClear = () => {
      const h = host?.getBoundingClientRect();
      clearRects = h
        ? [...clearEls]
            .filter((el) => el.isConnected)
            .map((el) => {
              const r = el.getBoundingClientRect();
              return [
                r.left - h.left,
                r.top - h.top,
                r.right - h.left,
                r.bottom - h.top,
              ];
            })
            .filter((r) => r[2] > r[0] && r[3] > r[1])
            // top to bottom, so a tag pushed below one is then tested against the next
            .sort((a, b) => a[3] - b[3])
        : [];
    };
    const ro =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver((entries) => {
            let clear = false;
            for (const e of entries) {
              if (clearEls.has(e.target) || e.target === host) clear = true;
              else
                widths.set(
                  e.target,
                  e.borderBoxSize?.[0]?.inlineSize ??
                    (e.target as HTMLElement).offsetWidth
                );
            }
            if (clear) measureClear();
            // place again with the new sizes
            requestFrame();
          });
    for (const el of tags.current.values()) ro?.observe(el);
    if (host) ro?.observe(host);
    // the stage's own labels and buttons: found again (and their places
    // measured) whenever the page's markup changes, and when they change size
    let rescan = true;
    const scan = () => {
      rescan = false;
      const now = document.querySelectorAll(
        "[data-keep-clear], [data-keep-tags-clear]"
      );
      for (const el of now)
        if (!clearEls.has(el)) {
          clearEls.add(el);
          ro?.observe(el);
        }
      for (const el of clearEls)
        if (!el.isConnected) {
          clearEls.delete(el);
          ro?.unobserve(el);
        }
    };
    const mo =
      typeof MutationObserver === "undefined"
        ? null
        : new MutationObserver(() => {
            rescan = true;
          });
    mo?.observe(document.body, { childList: true, subtree: true });
    const onResize = () => measureClear();
    window.addEventListener("resize", onResize);

    /** Biggest parts first: they win when labels collide. Re-sorted only when parts come or go. */
    let order: string[] = [];
    let orderFor = -1;
    const byArea = () => {
      if (orderFor !== bridge.anchorsVersion) {
        const { anchors } = bridge;
        order = parts
          .map((p) => p.key)
          .sort(
            (a, b) => (anchors.get(b)?.size ?? 0) - (anchors.get(a)?.size ?? 0)
          );
        orderFor = bridge.anchorsVersion;
      }
      return order;
    };
    let bySlotFor: ConfiguratorState["assembly"] | null = null;
    const bySlot = new Map<string, PartInstance>();
    const partFor = (st: ConfiguratorState, slot: string) => {
      if (bySlotFor !== st.assembly) {
        bySlotFor = st.assembly;
        bySlot.clear();
        for (const p of st.assembly.parts)
          if (p.slot && !bySlot.has(p.slot)) bySlot.set(p.slot, p);
      }
      return bySlot.get(slot);
    };
    let slotOrder: SlotDef[] = slots;
    let slotOrderFor: string | null = null;

    const taken: number[][] = [];
    const placeTag = (
      st: ConfiguratorState,
      key: string,
      width: number,
      height: number
    ) => {
      const { camera, anchors } = bridge;
      const el = tags.current.get(key);
      if (!el || !camera) return;
      const a = anchors.get(key);
      const wanted =
        !!a &&
        (st.labels || st.selected === key) &&
        !st.hidden[key] &&
        !(st.isolate && st.selected !== null && st.selected !== key);
      if (!wanted || !a) {
        hide(el);
        return;
      }
      v.copy(a.local);
      a.group.localToWorld(v).project(camera);
      const x = (v.x * 0.5 + 0.5) * width;
      const y = (-v.y * 0.5 + 0.5) * height;
      // before the browser has measured a new tag, assume a typical width for one frame
      const w = widths.get(el) ?? 96;
      const box = [
        x - w / 2,
        y - LABEL_LIFT - LABEL_H,
        x + w / 2,
        y - LABEL_LIFT,
      ];
      // a tag that would sit under the labels and buttons laid over the
      // stage is moved to just below them, where it can be read
      for (const r of clearRects) {
        if (box[0] < r[2] && box[2] > r[0] && box[1] < r[3] && box[3] > r[1]) {
          const down = r[3] + 4 - box[1];
          box[1] += down;
          box[3] += down;
        }
      }
      const offscreen =
        v.z > 1 ||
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
        hide(el);
        return;
      }
      taken.push(box);
      show(el, box[0], box[1]);
    };

    const place = () => {
      const { camera, width, height, anchors } = bridge;
      if (!camera) return;
      // the page changed: find the marked elements again and measure them once,
      // before this frame writes any styles
      if (rescan) {
        scan();
        measureClear();
      }
      const st = useStore.getState();

      /* part name tags: the selected one first, then by size */
      taken.length = 0;
      if (st.selected && tags.current.has(st.selected))
        placeTag(st, st.selected, width, height);
      for (const key of byArea())
        if (key !== st.selected) placeTag(st, key, width, height);

      /* slot markers */
      const on = st.markers && !st.preview && st.status === "ready";
      const placed: { x: number; y: number }[] = [];
      if (slotOrderFor !== st.openSlot) {
        slotOrderFor = st.openSlot;
        slotOrder = st.openSlot
          ? [...slots].sort(
              (a, b) =>
                Number(b.id === st.openSlot) - Number(a.id === st.openSlot)
            )
          : slots;
      }
      for (const slot of slotOrder) {
        const el = markers.current.get(slot.id);
        if (!el) continue;
        const part = partFor(st, slot.id);
        const ghosted =
          (part && st.hidden[part.key]) ||
          (st.isolate && st.selected !== null && part?.key !== st.selected);
        if (!on || ghosted) {
          hide(el);
          continue;
        }
        let pt: { x: number; y: number } | null = null;
        const anchor = st.assembly.anchors?.[slot.id];
        if (anchor) {
          const e = part?.explode ?? [0, 0, 0];
          const t = st.explode;
          pt = bridge.project([
            anchor[0] + e[0] * t,
            anchor[1] + e[1] * t,
            anchor[2] + e[2] * t,
          ]);
        }
        if (!pt && part) {
          // no anchor for this slot yet: pin it to its fitted part instead
          const a = anchors.get(part.key);
          if (a) {
            v.copy(a.local);
            a.group.localToWorld(v).project(camera);
            if (v.z <= 1)
              pt = {
                x: (v.x * 0.5 + 0.5) * width,
                y: (-v.y * 0.5 + 0.5) * height,
              };
          }
        }
        const visible =
          !!pt &&
          pt.x > 8 &&
          pt.x < width - 8 &&
          pt.y > 8 &&
          pt.y < height - 8 &&
          !placed.some(
            (q) => pt && Math.hypot(q.x - pt.x, q.y - pt.y) < MARKER_GAP
          );
        if (!pt || !visible) {
          hide(el);
          continue;
        }
        placed.push(pt);
        show(el, pt.x - MARKER / 2, pt.y - MARKER / 2);
      }
    };
    const run = () => {
      place();
      for (const hook of frameHooks) hook();
    };
    bridge.onFrame = run;
    requestFrame();
    return () => {
      if (bridge.onFrame === run) bridge.onFrame = null;
      ro?.disconnect();
      mo?.disconnect();
      window.removeEventListener("resize", onResize);
    };
  }, [parts, slots]);

  return (
    <div
      ref={root}
      className="pointer-events-none absolute inset-0 overflow-hidden"
      data-testid="scene-overlay"
    >
      <DimensionLines />
      <div aria-hidden="true">
        {parts.map((p) => (
          <div
            key={p.key}
            ref={(el) => {
              if (el) tags.current.set(p.key, el);
              else tags.current.delete(p.key);
            }}
            className="gs-tag"
            data-on={selected === p.key ? "true" : undefined}
            style={{ opacity: 0, visibility: "hidden" }}
          >
            {p.name}
          </div>
        ))}
      </div>
      {slots.map((slot) => {
        const product = slot.options.find((o) => o.id === picks?.[slot.id]);
        const isOpen = openSlot === slot.id;
        return (
          <button
            key={slot.id}
            type="button"
            ref={(el) => {
              if (el) markers.current.set(slot.id, el);
              else markers.current.delete(slot.id);
            }}
            data-slot={slot.id}
            aria-label={`${slot.label}: ${product ? partTitle(product) : "empty"}. Open this slot.`}
            onClick={() => focusSlot(slot.id)}
            className="group pointer-events-auto absolute left-0 top-0 grid h-10 w-10 place-items-center rounded-full transition-opacity duration-150 focus-visible:outline-none"
            style={{ opacity: 0, visibility: "hidden" }}
          >
            <span
              className={cn(
                "grid h-[18px] w-[18px] place-items-center rounded-full border-[1.5px] bg-ink-900/85 font-display text-[13px] font-semibold leading-none shadow-[0_0_0_3px_rgb(6_8_11/0.45)] transition-transform group-hover:scale-125 group-focus-visible:scale-125 group-focus-visible:ring-2 group-focus-visible:ring-accent",
                isOpen
                  ? "border-accent bg-accent text-accent-ink"
                  : product
                    ? "border-accent/80 text-accent"
                    : "border-fog-300/80 text-fog-100"
              )}
              aria-hidden="true"
            >
              {product ? (
                <span
                  className={cn(
                    "h-1.5 w-1.5 rounded-full",
                    isOpen ? "bg-accent-ink" : "bg-accent"
                  )}
                />
              ) : (
                "+"
              )}
            </span>
            <span
              className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 whitespace-nowrap rounded border border-ink-500 bg-ink-900/95 px-2 py-0.5 font-display text-xs tracking-wide text-fog-100 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
              aria-hidden="true"
            >
              {slot.label}
              {product ? "" : " (empty)"}
            </span>
          </button>
        );
      })}
    </div>
  );
}
