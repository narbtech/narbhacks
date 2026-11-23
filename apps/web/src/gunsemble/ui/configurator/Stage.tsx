"use client";

import {
  ArrowLeft,
  Box,
  LoaderCircle,
  TriangleAlert,
  Undo2,
} from "lucide-react";
import {
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
  useEffect,
  useRef,
} from "react";
import { getFirearm } from "../../catalog";
import { partTitle } from "../../catalog/title";
import { bridge } from "../../scene/bridge";
import Viewer from "../../scene/Viewer";
import { selectShown, useStore } from "../../state/store";
import { Button } from "../kit/button";
import { cn } from "../kit/cn";
import { tour } from "../tour";
import { SceneOverlay } from "./SceneOverlay";
import { Toolbar } from "./Toolbar";
import { usePageUi } from "./uiState";

/** What is under the pointer, else what is selected, else the firearm. */
function Caption() {
  const parts = useStore((s) => selectShown(s).assembly.parts);
  const hovered = useStore((s) => s.hovered);
  const selected = useStore((s) => s.selected);
  const build = useStore((s) => s.build);
  const def = useStore((s) => s.def);
  const key = hovered ?? selected;
  const part = key ? parts.find((p) => p.key === key) : undefined;
  const firearm = getFirearm(build?.firearmId);
  const eyebrow = part
    ? hovered && hovered !== selected
      ? "Pointing at"
      : "Selected"
    : "On the bench";
  const title = part
    ? part.product
      ? partTitle(part.product)
      : part.name
    : firearm
      ? `${firearm.brand} ${firearm.model}`
      : (def?.name ?? "");
  if (!title) return null;
  return (
    <div className="pointer-events-none min-w-0" aria-live="polite">
      <p className="gs-eyebrow">{eyebrow}</p>
      <p className="truncate font-display text-lg font-semibold leading-tight text-fog-50 sm:text-2xl">
        {title}
      </p>
      {part ? (
        <p className="truncate text-xs text-fog-400">
          {part.product ? part.name : part.group}
        </p>
      ) : null}
    </div>
  );
}

/**
 * Measures how far down the stage its top labels and buttons reach and keeps
 * it on the stage as `--gs-top-clear`, so what is centred under them (the
 * selected part's name, the compare banner) never lands on them. The phone
 * shows two or three rows there depending on the firearm.
 */
function useTopClear(stage: RefObject<HTMLDivElement | null>) {
  const firearmId = useStore((s) => s.build?.firearmId);
  const status = useStore((s) => s.status);
  // biome-ignore lint/correctness/useExhaustiveDependencies: the rows change with the firearm and when the model is ready
  useEffect(() => {
    const root = stage.current;
    if (!root || typeof ResizeObserver === "undefined") return;
    const marked = () =>
      root.querySelectorAll<HTMLElement>("[data-keep-clear]");
    const measure = () => {
      const top = root.getBoundingClientRect().top;
      let bottom = 0;
      for (const el of marked()) {
        const r = el.getBoundingClientRect();
        if (r.width > 0) bottom = Math.max(bottom, r.bottom - top);
      }
      root.style.setProperty("--gs-top-clear", `${Math.round(bottom)}px`);
    };
    const ro = new ResizeObserver(measure);
    for (const el of marked()) ro.observe(el);
    ro.observe(root);
    measure();
    return () => ro.disconnect();
  }, [stage, firearmId, status]);
}

function PreviewBanner() {
  const preview = useStore((s) => s.preview);
  if (!preview) return null;
  return (
    <div className="gs-glass pointer-events-auto flex items-center gap-3 border-accent/50 py-1.5 pl-3 pr-1.5 shadow-panel">
      <span
        className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-accent motion-reduce:animate-none"
        aria-hidden="true"
      />
      <p className="font-display text-sm tracking-wide text-fog-50">
        Showing:{" "}
        <span className="font-semibold text-accent">{preview.label}</span>
      </p>
      <Button
        size="sm"
        variant="primary"
        onClick={() => useStore.getState().showPreview("", null)}
      >
        <Undo2 size={14} aria-hidden="true" /> Back to my build
      </Button>
    </div>
  );
}

function StatusLayer() {
  const status = useStore((s) => s.status);
  const error = useStore((s) => s.error);
  const def = useStore((s) => s.def);
  const build = useStore((s) => s.build);
  const browse = usePageUi((s) => s.browse);
  if (status === "ready") return null;
  if (status === "loading") {
    return (
      <div
        className={cn(
          "absolute inset-0 z-20 grid place-items-center",
          def && "bg-ink-950/45"
        )}
      >
        <output className="gs-glass flex items-center gap-3 px-4 py-3 shadow-panel">
          <LoaderCircle
            size={18}
            className="animate-spin text-accent motion-reduce:animate-none"
            aria-hidden="true"
          />
          <span className="font-display text-sm tracking-wide text-fog-100">
            Loading the 3D model
          </span>
        </output>
      </div>
    );
  }
  const previous = def && build ? (getFirearm(build.firearmId) ?? null) : null;
  return (
    <div className="absolute inset-0 z-20 grid place-items-center bg-ink-950/70 p-4">
      <div className="gs-glass max-w-md p-5 shadow-panel" role="alert">
        <TriangleAlert size={22} className="text-warn" aria-hidden="true" />
        <h2 className="mt-2 font-display text-xl font-semibold text-fog-50">
          This 3D model is not available yet
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-fog-300">
          {error ?? "The model could not be loaded."} You can still browse the
          catalog and choose another firearm.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button variant="primary" onClick={() => browse()}>
            <ArrowLeft size={16} aria-hidden="true" /> Choose another firearm
          </Button>
          {def && build ? (
            <Button
              variant="outline"
              onClick={() => {
                const code = useStore.getState().code();
                if (code) void useStore.getState().openCode(code);
              }}
            >
              Back to{" "}
              {previous ? `${previous.brand} ${previous.model}` : def.name}
            </Button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

const HINT =
  "Drag to rotate · Right-drag or two fingers to pan · Scroll or pinch to zoom";

/** A small name tag for what is under the pointer or selected (simple view). */
function PartTag() {
  const parts = useStore((s) => selectShown(s).assembly.parts);
  const key = useStore((s) => s.hovered ?? s.selected);
  const part = key ? parts.find((p) => p.key === key) : undefined;
  if (!part) return null;
  return (
    <p
      className="pointer-events-none rounded-md bg-ink-900/80 px-2.5 py-1 text-sm text-fog-100"
      aria-live="polite"
    >
      {part.product ? partTitle(part.product) : part.name}
    </p>
  );
}

/** Keyboard control of the camera while the stage itself has focus. */
function stageKeys(e: KeyboardEvent<HTMLDivElement>) {
  if (e.target !== e.currentTarget || e.altKey || e.metaKey || e.ctrlKey)
    return;
  const step: Record<string, () => void> = {
    ArrowLeft: () => bridge.orbit(-12, 0),
    ArrowRight: () => bridge.orbit(12, 0),
    ArrowUp: () => bridge.orbit(0, -8),
    ArrowDown: () => bridge.orbit(0, 8),
    "+": () => bridge.zoomBy(0.85),
    "=": () => bridge.zoomBy(0.85),
    "-": () => bridge.zoomBy(1.18),
    _: () => bridge.zoomBy(1.18),
    f: () => bridge.fit(),
    F: () => bridge.fit(),
    "0": () => bridge.fit(),
  };
  const run = step[e.key];
  if (!run) return;
  e.preventDefault();
  run();
}

/**
 * The 3D viewport with everything that floats over it. The detailed view
 * brings its own toolbar; the simple view passes its controls in `overlay`.
 */
export function Stage({
  layout,
  variant = "detailed",
  overlay,
  className,
  style,
}: {
  layout: "desktop" | "phone";
  variant?: "detailed" | "simple";
  overlay?: (stage: RefObject<HTMLDivElement | null>) => ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useTopClear(ref);
  const simple = variant === "simple";
  return (
    <div
      ref={ref}
      {...tour("stage")}
      style={style}
      // biome-ignore lint/a11y/noNoninteractiveTabindex: the 3D view takes arrow keys and + / − when focused
      tabIndex={0}
      role="application"
      aria-label="3D view of the firearm. Arrow keys turn it, plus and minus zoom, F fits it to the screen."
      onKeyDown={stageKeys}
      className={cn(
        "relative flex flex-col overflow-hidden bg-[radial-gradient(120%_90%_at_50%_35%,#1a212a_0%,#0a0d11_62%,#06080b_100%)]",
        className
      )}
    >
      <div className="relative min-h-0 flex-1">
        <div className="absolute inset-0">
          <Viewer />
        </div>
        <SceneOverlay />
        {simple ? (
          // just under whatever the layout puts along the top, however many rows that is
          <div
            className="pointer-events-none absolute inset-x-0 z-20 flex justify-center px-3"
            style={{ top: "calc(var(--gs-top-clear, 72px) + 8px)" }}
          >
            <div data-keep-tags-clear="">
              <PartTag />
            </div>
          </div>
        ) : (
          <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start justify-between gap-3 p-3 sm:p-4">
            <Caption />
            <IllustrativeNote />
          </div>
        )}
        {/* below the top labels and buttons, and below the part's name when one is selected */}
        <div
          className={cn(
            "pointer-events-none absolute inset-x-0 z-20 flex justify-center px-3",
            simple ? null : "top-16 sm:top-20"
          )}
          style={
            simple
              ? { top: "calc(var(--gs-top-clear, 72px) + 52px)" }
              : undefined
          }
        >
          <PreviewBanner />
        </div>
        {overlay?.(ref)}
        <StatusLayer />
        {simple ? null : layout === "desktop" ? (
          <div className="absolute inset-x-0 bottom-3 z-10 flex flex-col items-center gap-1.5 px-3">
            <Toolbar stage={ref} variant="float" />
            <p className="text-center text-[11px] text-fog-500">{HINT}</p>
          </div>
        ) : (
          <p className="pointer-events-none absolute inset-x-0 bottom-1.5 z-10 text-center text-[10px] text-fog-500">
            {HINT}
          </p>
        )}
      </div>
      {!simple && layout === "phone" ? (
        <Toolbar stage={ref} variant="row" />
      ) : null}
    </div>
  );
}

export function IllustrativeNote({ className }: { className?: string }) {
  return (
    <p
      className={cn(
        "flex shrink-0 items-center gap-1.5 rounded border border-ink-500/80 bg-ink-900/70 px-2 py-1 font-display text-[11px] font-medium uppercase tracking-[0.12em] text-fog-300",
        className
      )}
    >
      <Box size={12} aria-hidden="true" /> Illustrative 3D model
    </p>
  );
}

export { HINT };
