"use client";

import { Maximize, Minus, Plus, RotateCcw } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { bridge } from "../../scene/bridge";
import { useExtras } from "../../state/extras";
import { useStore } from "../../state/store";
import { openCowitness } from "../cowitness/launch";
import { ExtrasIcon } from "../extras/common";
import { cn } from "../kit/cn";
import { VIEWS } from "./Toolbar";

/**
 * Press runs `fn` once; holding keeps running it until release, so plus and
 * minus zoom continuously for people who do not pinch.
 */
function useHold(fn: () => void) {
  const timer = useRef<number | null>(null);
  const fired = useRef(false);
  const stop = () => {
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = null;
  };
  // biome-ignore lint/correctness/useExhaustiveDependencies: stop only touches a ref
  useEffect(() => stop, []);
  const loop = () => {
    fn();
    timer.current = window.setTimeout(loop, 70);
  };
  return {
    onPointerDown: (e: React.PointerEvent) => {
      if (e.button !== 0) return;
      fired.current = true;
      fn();
      stop();
      timer.current = window.setTimeout(loop, 380);
    },
    onPointerUp: stop,
    onPointerLeave: stop,
    onPointerCancel: stop,
    // keyboard activation (Enter, Space) arrives as a click with no pointer press
    onClick: () => {
      if (!fired.current) fn();
      fired.current = false;
    },
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  };
}

function RoundButton({
  label,
  children,
  big,
  ...rest
}: {
  label: string;
  children: ReactNode;
  big?: boolean;
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        "grid shrink-0 select-none place-items-center rounded-full text-fog-100 transition-colors active:bg-accent/30",
        big ? "h-12 w-12" : "h-10 w-10",
        "hover:bg-ink-600"
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

/** Zoom in, zoom out (hold to keep going), fit the whole firearm, reset the view. */
export function ZoomButtons({
  big,
  vertical,
}: {
  big?: boolean;
  vertical?: boolean;
}) {
  const zin = useHold(() => bridge.zoomBy(0.9));
  const zout = useHold(() => bridge.zoomBy(1.11));
  const size = big ? 20 : 17;
  return (
    <div className={cn("flex items-center gap-0.5", vertical && "flex-col")}>
      <RoundButton label="Zoom in (hold to keep zooming)" big={big} {...zin}>
        <Plus size={size} />
      </RoundButton>
      <RoundButton label="Zoom out (hold to keep zooming)" big={big} {...zout}>
        <Minus size={size} />
      </RoundButton>
      <RoundButton
        label="Fit the whole firearm"
        big={big}
        onClick={() => bridge.fit()}
      >
        <Maximize size={size - 1} />
      </RoundButton>
      <RoundButton
        label="Reset view"
        big={big}
        onClick={() => useStore.getState().setView("hero")}
      >
        <RotateCcw size={size - 1} />
      </RoundButton>
    </div>
  );
}

const CHIP_LABEL: Record<string, string> = {
  hero: "Studio",
  right: "Right",
  left: "Left",
  top: "Top",
  front: "Muzzle",
  shooter: "Sights",
};

/** Camera presets as labelled chips, not a buried menu. */
export function ViewChips({
  className,
  big,
}: {
  className?: string;
  big?: boolean;
}) {
  const view = useStore((s) => s.view.name);
  return (
    <fieldset
      className={cn(
        "flex min-w-0 gap-1.5 overflow-x-auto [scrollbar-width:none]",
        className
      )}
      aria-label="Camera views"
    >
      {VIEWS.map((v) => (
        <button
          key={v.id}
          type="button"
          aria-pressed={view === v.id}
          onClick={() => useStore.getState().setView(v.id)}
          className={cn(
            "shrink-0 rounded-full border px-3 text-xs transition-colors active:bg-accent/30",
            big ? "min-h-10 text-sm" : "min-h-8",
            view === v.id
              ? "border-accent/70 bg-accent/15 text-fog-50"
              : "border-ink-500 bg-ink-900/80 text-fog-300 hover:text-fog-50"
          )}
        >
          {CHIP_LABEL[v.id] ?? v.label}
        </button>
      ))}
      <CowitnessChip big={big} />
      <XrayChip big={big} />
    </fieldset>
  );
}

/** Opens the co-witness view, next to the camera chips. */
function CowitnessChip({ big }: { big?: boolean }) {
  const open = useExtras((s) => s.panel === "cw");
  return (
    <button
      type="button"
      aria-pressed={open}
      onClick={() => openCowitness()}
      style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}
      className={cn(
        "shrink-0 rounded-full border px-3 text-xs transition-colors active:bg-accent/30",
        big ? "min-h-10 text-sm" : "min-h-8",
        open
          ? "border-accent/70 bg-accent/15 text-fog-50"
          : "border-ink-500 bg-ink-900/80 text-fog-300 hover:text-fog-50"
      )}
    >
      <ExtrasIcon kind="cw" size={13} />
      Co-witness
    </button>
  );
}

/** X-ray view, next to the camera chips: the shells around other parts turn to glass. */
function XrayChip({ big }: { big?: boolean }) {
  const on = useStore((s) => s.xray);
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => useStore.getState().setXray(!on)}
      title={on ? "Turn x-ray off" : "See inside: x-ray view"}
      style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}
      className={cn(
        "shrink-0 rounded-full border px-3 text-xs transition-colors active:bg-accent/30",
        big ? "min-h-10 text-sm" : "min-h-8",
        on
          ? "border-accent/70 bg-accent/15 text-fog-50"
          : "border-ink-500 bg-ink-900/80 text-fog-300 hover:text-fog-50"
      )}
    >
      <ExtrasIcon kind="xray" size={13} />
      X-ray
    </button>
  );
}

const HINT_KEY = "gunsemble:gesture-hint";

/** One line on how to move the model, shown on a first visit until the model is touched. */
export function GestureHint({
  phone,
  className,
}: {
  phone: boolean;
  className?: string;
}) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    let seen = true;
    try {
      seen = window.localStorage.getItem(HINT_KEY) === "1";
    } catch {
      seen = false;
    }
    if (seen) return;
    setShow(true);
    const done = () => {
      setShow(false);
      try {
        window.localStorage.setItem(HINT_KEY, "1");
      } catch {
        // storage unavailable: the hint shows again next visit
      }
    };
    const t = window.setTimeout(done, 9000);
    const onDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement).tagName === "CANVAS") done();
    };
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("pointerdown", onDown);
    };
  }, []);
  if (!show) return null;
  return (
    <output
      className={cn(
        "pointer-events-none block rounded-full bg-ink-900/90 px-3.5 py-2 text-center text-xs text-fog-100 shadow-panel",
        className
      )}
    >
      {phone
        ? "One finger turns the model · pinch to zoom · two fingers move it · double tap a part to look closer"
        : "Drag to turn · right-drag to move · scroll or + and − to zoom · double-click a part to look closer"}
    </output>
  );
}
