"use client";

import { type PointerEvent, useEffect, useRef } from "react";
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
import { HINT, IllustrativeNote, Stage } from "./Stage";
import { usePageUi } from "./uiState";

/** Tapping a part opens its category with that slot expanded. */
function usePartTapOpensDrawer() {
  useEffect(
    () =>
      useStore.subscribe((s, prev) => {
        if (!s.selected || s.selected === prev.selected || s.preview) return;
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
  usePartTapOpensDrawer();
  const tap = useTapAwayCloses();
  const drawerOpen = usePageUi((s) => !!s.drawer);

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
              <div className="pointer-events-none absolute left-4 top-4 z-20">
                <SummaryPill className="pointer-events-auto" />
              </div>
              <div
                className={cn(
                  "pointer-events-none absolute top-4 z-20 flex items-center gap-2 transition-[right]",
                  drawerOpen ? "right-[404px]" : "right-4"
                )}
              >
                <IllustrativeNote />
                <ViewCluster stage={ref} />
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
                <p className="text-center text-[11px] text-fog-500">{HINT}</p>
              </div>
              <Drawer variant="side" />
              <FirearmOverlay variant="panel" />
            </>
          )}
        />
      </main>
    );
  }

  return (
    <main className="flex min-h-0 flex-1 flex-col">
      <h1 className="sr-only">Configurator</h1>
      <div className="relative min-h-0 flex-1" {...tap}>
        <Stage
          layout="phone"
          variant="simple"
          className="absolute inset-0"
          overlay={(ref) => (
            <>
              <div className="pointer-events-none absolute left-3 top-3 z-20">
                <IllustrativeNote className="text-[10px]" />
              </div>
              <div className="pointer-events-none absolute right-3 top-3 z-20">
                <ViewCluster stage={ref} compact />
              </div>
              <p className="pointer-events-none absolute inset-x-0 bottom-1.5 z-10 text-center text-[10px] text-fog-500">
                {HINT}
              </p>
            </>
          )}
        />
      </div>
      <div className="border-t border-ink-600/70 bg-ink-900">
        <div className="px-3 pt-2">
          <SummaryPill className="w-full justify-center" />
        </div>
        <CategoryBar variant="chips" />
      </div>
      <Drawer variant="sheet" />
      <FirearmOverlay variant="sheet" />
    </main>
  );
}
