"use client";

import {
  Camera,
  Expand,
  Gauge,
  Lightbulb,
  MapPin,
  Minimize,
  RotateCw,
  Ruler,
  SplitSquareHorizontal,
  Tag,
  Video,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { type ReactNode, type RefObject, useEffect, useState } from "react";
import { bridge } from "../../scene/bridge";
import { useExtras } from "../../state/extras";
import { baseBuild, encodeBuild } from "../../state/share";
import {
  type Quality,
  selectShown,
  useStore,
  type ViewName,
} from "../../state/store";
import { openCowitness } from "../cowitness/launch";
import { ExtrasIcon } from "../extras/common";
import { cn } from "../kit/cn";
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuRadio,
  MenuTrigger,
} from "../kit/menu";
import { Tooltip } from "../kit/tooltip";
import { useDimensionLinesAvailable } from "./DimensionLines";
import { ExplodeSlider } from "./ExplodeSlider";
import { usePageUi } from "./uiState";

export const VIEWS: { id: ViewName; label: string }[] = [
  { id: "hero", label: "Studio" },
  { id: "right", label: "Right side" },
  { id: "left", label: "Left side" },
  { id: "top", label: "Top" },
  { id: "front", label: "Muzzle" },
  { id: "shooter", label: "Sights" },
];

export const QUALITY: { value: Quality; label: string; hint: string }[] = [
  { value: "high", label: "High", hint: "Sharpest" },
  { value: "balanced", label: "Balanced", hint: "Smoother" },
  { value: "lite", label: "Lite", hint: "Older devices" },
];

function ToolButton({
  label,
  pressed,
  onClick,
  children,
  className,
  disabled,
}: {
  label: string;
  disabled?: boolean;
  pressed?: boolean;
  onClick?(): void;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Tooltip label={label}>
      <button
        type="button"
        aria-label={label}
        aria-pressed={pressed}
        onClick={onClick}
        disabled={disabled}
        className={cn(
          "grid h-10 w-10 shrink-0 disabled:opacity-40 disabled:hover:bg-transparent place-items-center rounded-md text-fog-300 transition-colors hover:bg-ink-700 hover:text-fog-50",
          pressed &&
            "bg-accent/15 text-accent hover:bg-accent/20 hover:text-accent",
          className
        )}
      >
        {children}
      </button>
    </Tooltip>
  );
}

/** Opens the co-witness view: the shooter's view through the optic, with iron sights. */
function CowitnessTool() {
  const open = useExtras((s) => s.panel === "cw");
  return (
    <ToolButton
      label="Co-witness view"
      pressed={open}
      onClick={() => openCowitness()}
    >
      <ExtrasIcon kind="cw" size={18} />
    </ToolButton>
  );
}

/** X-ray view: the shells around other parts turn to glass. */
function XrayTool() {
  const on = useStore((s) => s.xray);
  return (
    <ToolButton
      label={on ? "Turn x-ray off" : "X-ray view"}
      pressed={on}
      onClick={() => useStore.getState().setXray(!on)}
    >
      <ExtrasIcon kind="xray" size={18} />
    </ToolButton>
  );
}

const Divider = () => (
  <span className="mx-0.5 h-6 w-px shrink-0 bg-ink-600" aria-hidden="true" />
);

export function useFullscreen(target: RefObject<HTMLElement | null>) {
  const [supported, setSupported] = useState(false);
  const [active, setActive] = useState(false);
  useEffect(() => {
    if (typeof document === "undefined") return;
    setSupported(
      !!document.fullscreenEnabled &&
        !!document.documentElement.requestFullscreen
    );
    const sync = () => setActive(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, []);
  const toggle = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await target.current?.requestFullscreen();
    } catch {
      useStore.getState().notify("The browser did not allow fullscreen here.");
    }
  };
  return { supported, active, toggle };
}

/** Before/after: show the firearm's stock build, or go back to the current one. */
export function compareWithStock() {
  const st = useStore.getState();
  if (st.preview) {
    st.showPreview("", null);
    return;
  }
  if (!st.def || !st.build) return;
  const stock = encodeBuild(baseBuild(st.def, st.build.firearmId), st.def);
  if (stock === st.code()) {
    st.notify(
      "This build is still the stock configuration, so there is nothing to compare yet."
    );
    return;
  }
  st.showPreview("Stock", stock);
}

/** Capture the view and show it in the screenshot dialog. */
export async function takeScreenshot() {
  const st = useStore.getState();
  try {
    const url = await bridge.capture();
    if (!url) {
      st.notify("Screenshots are not available in this viewer yet.");
      return;
    }
    usePageUi.setState({ shot: url, dialog: "screenshot" });
  } catch {
    st.notify("The screenshot could not be taken.");
  }
}

/** Viewport controls: camera, explode, overlays, compare, fullscreen, screenshot, quality. */
export function Toolbar({
  stage,
  variant,
}: {
  stage: RefObject<HTMLElement | null>;
  variant: "float" | "row";
}) {
  const spin = useStore((s) => s.spin);
  const labels = useStore((s) => s.labels);
  const showDims = usePageUi((s) => s.showDimensions);
  const dimsAvail = useDimensionLinesAvailable();
  const markers = useStore((s) => s.markers);
  const beams = useStore((s) => s.beams);
  const quality = useStore((s) => s.quality);
  const previewing = useStore((s) => !!s.preview);
  const hasEmitters = useStore((s) =>
    selectShown(s).assembly.parts.some((p) => p.emitters?.length)
  );
  const ready = useStore((s) => s.status === "ready");
  const fs = useFullscreen(stage);
  const [capturing, setCapturing] = useState(false);
  const st = useStore.getState();

  const compare = compareWithStock;
  const shoot = async () => {
    setCapturing(true);
    await takeScreenshot();
    setCapturing(false);
  };

  return (
    <div
      role="toolbar"
      aria-label="Viewport controls"
      className={cn(
        "flex items-center gap-0.5",
        variant === "float"
          ? "gs-glass max-w-full overflow-x-auto px-1.5 py-1 shadow-panel [scrollbar-width:none]"
          : "gs-scroll w-full overflow-x-auto overflow-y-hidden border-y border-ink-600 bg-ink-900 px-2 py-1 [scrollbar-width:none]",
        !ready && "pointer-events-none opacity-50"
      )}
    >
      <ToolButton
        label={spin ? "Stop turntable" : "Turntable spin"}
        pressed={spin}
        onClick={() => st.toggle("spin")}
      >
        <RotateCw size={18} />
      </ToolButton>
      <ToolButton label="Zoom in" onClick={() => bridge.zoomBy(0.8)}>
        <ZoomIn size={18} />
      </ToolButton>
      <ToolButton label="Zoom out" onClick={() => bridge.zoomBy(1.25)}>
        <ZoomOut size={18} />
      </ToolButton>
      <Menu>
        <Tooltip label="Camera views">
          <MenuTrigger asChild>
            <button
              type="button"
              aria-label="Camera views"
              className="flex h-10 min-w-10 shrink-0 items-center justify-center gap-1.5 rounded-md px-2.5 font-display lg:px-0 2xl:px-2.5 text-sm text-fog-300 hover:bg-ink-700 hover:text-fog-50"
            >
              <Video size={18} aria-hidden="true" />
              <span className="lg:sr-only 2xl:not-sr-only">Views</span>
            </button>
          </MenuTrigger>
        </Tooltip>
        <MenuContent label="Camera" side="top">
          {VIEWS.map((v) => (
            <MenuItem key={v.id} onSelect={() => st.setView(v.id)}>
              {v.label}
            </MenuItem>
          ))}
        </MenuContent>
      </Menu>
      <Divider />
      <ExplodeSlider compact className="px-1.5" />
      <Divider />
      <ToolButton
        label={labels ? "Hide part labels" : "Show part labels"}
        pressed={labels}
        onClick={() => st.toggle("labels")}
      >
        <Tag size={18} />
      </ToolButton>
      <ToolButton
        label={
          dimsAvail.ok
            ? showDims
              ? "Hide dimensions on the model"
              : "Show dimensions on the model"
            : `Show dimensions on the model. ${dimsAvail.reason}`
        }
        pressed={showDims}
        disabled={!dimsAvail.ok}
        onClick={() => usePageUi.getState().setShowDimensions(!showDims)}
      >
        <Ruler size={18} />
      </ToolButton>
      <ToolButton
        label={markers ? "Hide slot markers" : "Show slot markers"}
        pressed={markers}
        onClick={() => st.toggle("markers")}
      >
        <MapPin size={18} />
      </ToolButton>
      {hasEmitters ? (
        <ToolButton
          label={beams ? "Lights and lasers off" : "Lights and lasers on"}
          pressed={beams}
          onClick={() => st.toggle("beams")}
        >
          <Lightbulb size={18} />
        </ToolButton>
      ) : null}
      <ToolButton
        label={previewing ? "Back to my build" : "Compare with stock"}
        pressed={previewing}
        onClick={compare}
      >
        <SplitSquareHorizontal size={18} />
      </ToolButton>
      <CowitnessTool />
      <XrayTool />
      <Divider />
      {fs.supported ? (
        <ToolButton
          label={fs.active ? "Exit fullscreen" : "Fullscreen"}
          pressed={fs.active}
          onClick={fs.toggle}
        >
          {fs.active ? <Minimize size={18} /> : <Expand size={18} />}
        </ToolButton>
      ) : null}
      <ToolButton
        label="Screenshot"
        onClick={shoot}
        className={capturing ? "animate-pulse" : undefined}
      >
        <Camera size={18} />
      </ToolButton>
      <Menu>
        <Tooltip label="Render quality">
          <MenuTrigger asChild>
            <button
              type="button"
              aria-label={`Render quality: ${quality}`}
              className="flex h-10 min-w-10 shrink-0 items-center justify-center gap-1.5 rounded-md px-2.5 font-display lg:px-0 2xl:px-2.5 text-sm capitalize text-fog-300 hover:bg-ink-700 hover:text-fog-50"
            >
              <Gauge size={18} aria-hidden="true" />
              <span className="lg:sr-only 2xl:not-sr-only">{quality}</span>
            </button>
          </MenuTrigger>
        </Tooltip>
        <MenuContent label="Render quality" side="top" align="end">
          <MenuRadio
            value={quality}
            onValueChange={(q) => st.setQuality(q as Quality)}
            options={QUALITY}
          />
        </MenuContent>
      </Menu>
    </div>
  );
}
