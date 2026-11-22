"use client";

import {
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { bridge } from "../../../scene/bridge";
import { cn } from "../../kit/cn";
import type { Snap } from "../uiState";

const PEEK = 248;
const TOP_GAP = 12;
const SETTLE = "transform 280ms cubic-bezier(0.22, 1, 0.36, 1)";
/** Room the phone's floating controls keep on the stage when no sheet is up. */
export const STAGE_INSETS = { top: 76, right: 64, bottom: 28, left: 0 };

function useViewport() {
  const [vp, setVp] = useState(() =>
    typeof window === "undefined"
      ? { w: 390, h: 844 }
      : { w: window.innerWidth, h: window.innerHeight }
  );
  useEffect(() => {
    const on = () => setVp({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);
  return vp;
}

/** Height of the phone's bottom bar in px, read from the page's CSS variable. */
function barHeight(el: HTMLElement | null): number {
  if (!el) return 64;
  const v = getComputedStyle(el).getPropertyValue("--gs-bottom-bar-px");
  return Number.parseFloat(v) || 64;
}

/**
 * A bottom sheet with snap points: peek (the model stays in view), half and
 * full. It follows the finger one to one on its handle and header and settles
 * with a short spring; a swipe down past peek dismisses it. Only `transform`
 * animates, and the 3D canvas behind it never resizes: the camera re-frames
 * into the space left once the sheet has settled. In landscape it becomes a
 * panel on the right.
 */
export function BottomSheet({
  label,
  snap,
  snaps = ["peek", "half", "full"],
  onSnap,
  onDismiss,
  landscape,
  header,
  children,
}: {
  label: string;
  snap: Snap;
  snaps?: Snap[];
  onSnap(snap: Snap): void;
  onDismiss(): void;
  landscape: boolean;
  header: ReactNode;
  children: ReactNode;
}) {
  const vp = useViewport();
  const sheet = useRef<HTMLDivElement>(null);
  const [bar, setBar] = useState(64);
  // biome-ignore lint/correctness/useExhaustiveDependencies: re-read when the viewport height changes
  useLayoutEffect(() => setBar(barHeight(sheet.current)), [vp.h]);
  const full = Math.max(PEEK + 40, vp.h - bar - TOP_GAP);
  const heights: Record<Snap, number> = {
    peek: Math.min(PEEK, full),
    half: Math.round(Math.max(PEEK + 40, (vp.h - bar) * 0.55)),
    full,
  };
  const current = snaps.includes(snap) ? snap : (snaps[0] as Snap);
  const offset = (s: Snap) => full - heights[s];
  const panelW = Math.min(400, Math.round(vp.w * 0.46));

  // open from below, then settle at the snap
  const [entered, setEntered] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setEntered(true));
    return () => cancelAnimationFrame(id);
  }, []);

  // tell the camera what the sheet covers, once it has settled
  // biome-ignore lint/correctness/useExhaustiveDependencies: heights follow the viewport and the snap
  useEffect(() => {
    const t = window.setTimeout(() => {
      if (landscape) bridge.setInsets({ ...STAGE_INSETS, right: panelW + 8 });
      else bridge.setInsets({ ...STAGE_INSETS, bottom: heights[current] + 8 });
    }, 300);
    return () => window.clearTimeout(t);
  }, [current, landscape, panelW, vp.h]);
  useEffect(() => () => bridge.setInsets(STAGE_INSETS), []);

  const drag = useRef<{
    y0: number;
    t0: number;
    base: number;
    last: number;
    lastT: number;
    v: number;
  } | null>(null);
  const raf = useRef(0);
  const setY = (y: number, animate: boolean) => {
    const el = sheet.current;
    if (!el) return;
    el.style.transition = animate ? SETTLE : "none";
    el.style.transform = `translate3d(0, ${y}px, 0)`;
  };

  const onDown = (e: React.PointerEvent) => {
    if (landscape || e.button !== 0) return;
    if ((e.target as HTMLElement).closest("button, a, input, select, textarea"))
      return;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    drag.current = {
      y0: e.clientY,
      t0: e.timeStamp,
      base: offset(current),
      last: e.clientY,
      lastT: e.timeStamp,
      v: 0,
    };
    setY(offset(current), false);
  };
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dt = Math.max(1, e.timeStamp - d.lastT);
    d.v = (e.clientY - d.last) / dt; // px per ms, positive is downward
    d.last = e.clientY;
    d.lastT = e.timeStamp;
    const y = Math.max(0, d.base + (e.clientY - d.y0));
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(() => setY(y, false));
  };
  const onUp = (e: React.PointerEvent) => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    cancelAnimationFrame(raf.current);
    const y = Math.max(0, d.base + (e.clientY - d.y0));
    const visible = full - y;
    // a flick decides by direction; a slow drag by the nearest snap
    const flick = Math.abs(d.v) > 0.6 ? Math.sign(d.v) : 0;
    const order = snaps.slice().sort((a, b) => heights[a] - heights[b]);
    if (
      visible < heights[order[0] as Snap] * 0.6 ||
      (flick > 0 && visible < heights[order[0] as Snap] + 24)
    ) {
      setY(full + 40, true);
      window.setTimeout(onDismiss, 200);
      return;
    }
    let next: Snap;
    if (flick) {
      const i = order.indexOf(current);
      const bigger = order.filter((s) => heights[s] > visible + 8);
      const smaller = order.filter((s) => heights[s] < visible - 8);
      next =
        (flick < 0 ? bigger[0] : smaller[smaller.length - 1]) ??
        (order[i] as Snap);
    } else
      next = order.reduce((a, b) =>
        Math.abs(heights[b] - visible) < Math.abs(heights[a] - visible) ? b : a
      );
    setY(offset(next), true);
    if (next !== current) onSnap(next);
  };

  // settle to the snap whenever it changes from outside a drag
  // biome-ignore lint/correctness/useExhaustiveDependencies: offset follows the heights
  useLayoutEffect(() => {
    if (landscape || drag.current) return;
    setY(entered ? offset(current) : full, entered);
  }, [current, entered, full, landscape]);

  return (
    <section
      ref={sheet}
      aria-label={label}
      className={cn(
        "fixed z-40 flex flex-col bg-ink-850 shadow-[0_-12px_40px_-12px_rgb(0_0_0/0.8)] will-change-transform",
        landscape
          ? "right-0 top-0 rounded-l-2xl border-l border-ink-600 pt-[env(safe-area-inset-top)]"
          : "inset-x-0 rounded-t-2xl border-t border-ink-600"
      )}
      style={
        landscape
          ? { width: panelW, bottom: "var(--gs-bottom-bar)" }
          : {
              height: full,
              bottom: "var(--gs-bottom-bar)",
              transform: `translate3d(0, ${full}px, 0)`,
            }
      }
    >
      <div
        className={cn(
          "shrink-0 touch-none select-none",
          !landscape && "cursor-grab active:cursor-grabbing"
        )}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      >
        {landscape ? null : (
          <div className="flex justify-center pb-0.5 pt-2" aria-hidden="true">
            <span className="h-1.5 w-11 rounded-full bg-ink-500" />
          </div>
        )}
        {header}
      </div>
      <div
        className={cn(
          "min-h-0 flex-1 overflow-y-auto overscroll-contain [scrollbar-width:thin]",
          !landscape && current === "peek" && "overflow-hidden"
        )}
        // at peek, the content area is the visible strip; lower snaps show more
        style={landscape ? undefined : { maxHeight: heights[current] - 64 }}
      >
        {children}
      </div>
    </section>
  );
}
