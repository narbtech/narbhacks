"use client";

import { type PointerEvent, useEffect, useRef } from "react";
import { bridge } from "../../scene/bridge";
import { useStore } from "../../state/store";
import { cn } from "../kit/cn";
import { groupOfSlot } from "./categories";
import { Drawer } from "./Drawer";
import {
  CategoryBar,
  FirearmOverlay,
  SummaryPill,
  ViewCluster,
} from "./SimpleControls";
import { IllustrativeNote, Stage } from "./Stage";
import { usePageUi } from "./uiState";
import { GestureHint, ViewChips } from "./ViewControls";

/** Tapping a part opens its category with that slot expanded. */
export function usePartTapOpensDrawer() {
  useEffect(
    () =>
      useStore.subscribe((s, prev) => {
        if (!s.selected || s.selected === prev.selected || s.preview) return;
        if (usePageUi.getState().layout !== "simple") return;
        const part = s.assembly.parts.find((p) => p.key === s.selected);
        const slot = part?.slot
          ? s.def?.slots.find((x) => x.id === part.slot)
          : undefined;
        if (!slot) return;
        const ui = usePageUi.getState();
        const d = ui.drawer;
        if (d?.kind === "group" && d.slot === slot.id) return;
        ui.setDrawer({
          kind: "group",
          group: groupOfSlot(slot),
          slot: slot.id,
        });
      }),
    []
  );
}

/** A tap on the model that hits no part closes the drawer; drags do not. */
function useTapAwayCloses() {
  const down = useRef<{ x: number; y: number } | null>(null);
  return {
    onPointerDown: (e: PointerEvent) => {
      down.current =
        (e.target as HTMLElement).tagName === "CANVAS"
          ? { x: e.clientX, y: e.clientY }
          : null;
    },
    onPointerUp: (e: PointerEvent) => {
      const d = down.current;
      down.current = null;
      if (!d || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 6) return;
      // the viewer clears the selection on a miss; check after it has
      window.setTimeout(() => {
        if (
          !useStore.getState().selected &&
          usePageUi.getState().drawer?.kind === "group"
        )
          usePageUi.getState().setDrawer(null);
      }, 0);
    },
  };
}

/** The default view: the model, a category bar, one drawer, one summary pill. */
export function SimpleView({ desktop }: { desktop: boolean }) {
  const tap = useTapAwayCloses();
  const drawerOpen = usePageUi((s) => !!s.drawer);

  // frame the model in the part of the stage the drawer leaves free
  useEffect(() => {
    if (!desktop) return;
    const t = window.setTimeout(
      () =>
        bridge.setInsets({
          top: 84,
          bottom: 132,
          left: 0,
          right: drawerOpen ? 404 : 0,
        }),
      drawerOpen ? 0 : 120
    );
    return () => window.clearTimeout(t);
  }, [desktop, drawerOpen]);

  if (desktop) {
    return (
      <main className="relative min-h-0 flex-1" {...tap}>
        <h1 className="sr-only">Configurator</h1>
        <Stage
          layout="desktop"
          variant="simple"
          className="absolute inset-0"
          overlay={(ref) => (
            <>
              <div
                data-keep-clear=""
                className="pointer-events-none absolute left-4 top-4 z-20 flex flex-col items-start gap-2"
              >
                <SummaryPill className="pointer-events-auto" />
                {/* with the drawer open the buttons on the right reach this far: the label moves under the summary */}
                {drawerOpen ? <IllustrativeNote /> : null}
              </div>
              <div
                data-keep-clear=""
                className={cn(
                  "pointer-events-none absolute top-4 z-20 flex flex-col items-end gap-2",
                  drawerOpen ? "right-[404px]" : "right-4"
                )}
              >
                <div className="flex items-center gap-2">
                  {drawerOpen ? null : <IllustrativeNote />}
                  <ViewCluster stage={ref} />
                </div>
                <ViewChips className="pointer-events-auto max-w-[min(560px,60vw)]" />
              </div>
              <div
                className={cn(
                  "pointer-events-none absolute bottom-4 left-4 z-20 flex flex-col items-center gap-1.5",
                  drawerOpen ? "right-[404px]" : "right-4"
                )}
              >
                <div className="pointer-events-auto max-w-full">
                  <CategoryBar variant="bar" />
                </div>
                <GestureHint phone={false} />
              </div>
              <Drawer variant="side" />
              <FirearmOverlay variant="panel" />
            </>
          )}
        />
      </main>
    );
  }

  return null;
}
