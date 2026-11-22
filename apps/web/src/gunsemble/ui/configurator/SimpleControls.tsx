"use client";

import {
  Cog,
  Crosshair,
  Flashlight,
  Hand,
  Layers,
  MoveRight,
  Palette,
  RotateCcw,
  SlidersHorizontal,
  Telescope,
  X,
} from "lucide-react";
import { type RefObject, useEffect } from "react";
import { type Quality, selectShown, useStore } from "../../state/store";
import { money } from "../format";
import { Button } from "../kit/button";
import { cn } from "../kit/cn";
import {
  Menu,
  MenuCheck,
  MenuContent,
  MenuItem,
  MenuLabel,
  MenuRadio,
  MenuSeparator,
  MenuTrigger,
} from "../kit/menu";
import { Tooltip } from "../kit/tooltip";
import { summarize } from "./BuildPanel";
import { type GroupId, groupsFor } from "./categories";
import { ExplodeSlider } from "./ExplodeSlider";
import { FirearmBrowser } from "./FirearmBrowser";
import { typingIn } from "./SearchBox";
import {
  compareWithStock,
  QUALITY,
  takeScreenshot,
  useFullscreen,
  VIEWS,
} from "./Toolbar";
import { usePageUi } from "./uiState";

const ICONS: Record<GroupId, typeof Crosshair> = {
  firearm: Crosshair,
  optics: Telescope,
  barrel: MoveRight,
  stock: Hand,
  accessories: Flashlight,
  magazine: Layers,
  internals: Cog,
  finish: Palette,
};

/** At most eight labelled buttons, the same set for every platform. */
export function CategoryBar({ variant }: { variant: "bar" | "chips" }) {
  const def = useStore((s) => s.def);
  const drawer = usePageUi((s) => s.drawer);
  const browserOpen = usePageUi((s) => s.browserOpen);
  const groups = groupsFor(def);
  const chips = variant === "chips";
  return (
    <nav
      aria-label="Parts by category"
      className={cn(
        "flex gap-1",
        chips
          ? "gs-scroll w-full overflow-x-auto overflow-y-hidden px-3 py-2 [scrollbar-width:none]"
          : "gs-glass max-w-full overflow-x-auto p-1.5 shadow-panel [scrollbar-width:none]"
      )}
    >
      {groups.map((g) => {
        const Icon = ICONS[g.id];
        const active =
          g.id === "firearm"
            ? browserOpen
            : drawer?.kind === "group" && drawer.group === g.id;
        return (
          <button
            key={g.id}
            type="button"
            aria-pressed={active}
            title={g.label}
            onClick={() => {
              const ui = usePageUi.getState();
              if (g.id === "firearm") ui.setBrowserOpen(!ui.browserOpen);
              else
                ui.setDrawer(
                  active ? null : { kind: "group", group: g.id, slot: null }
                );
            }}
            className={cn(
              "flex shrink-0 items-center justify-center rounded-md font-display font-medium tracking-wide transition-colors",
              chips
                ? "min-h-10 gap-1.5 rounded-full border border-ink-500 px-3.5 text-sm text-fog-300"
                : "min-h-14 min-w-[84px] flex-col gap-1 px-3 text-[13px] text-fog-300 hover:bg-ink-700 hover:text-fog-50",
              active &&
                (chips
                  ? "border-accent bg-accent/15 text-fog-50"
                  : "bg-accent/15 text-fog-50")
            )}
          >
            <Icon
              size={chips ? 15 : 18}
              className={active ? "text-accent" : undefined}
              aria-hidden="true"
            />
            {g.short}
          </button>
        );
      })}
    </nav>
  );
}

/** Parts count, the total as labelled on the build sheet, and how many fits need checking. */
export function SummaryPill({ className }: { className?: string }) {
  const def = useStore((s) => s.def);
  const build = useStore((s) => s.build);
  const open = usePageUi((s) => s.drawer?.kind === "summary");
  const setDrawer = usePageUi((s) => s.setDrawer);
  if (!def || !build) return null;
  const { lines, total, totalLabel, counts, allSourced, base } = summarize(
    def,
    build
  );
  const check = counts.UNVERIFIED + counts.INCOMPATIBLE;
  return (
    <button
      type="button"
      aria-expanded={open}
      aria-label={`Your build: ${lines.length} parts, ${totalLabel} ${money(total)}, ${check} to check. Open the summary.`}
      onClick={() => setDrawer(open ? null : { kind: "summary" })}
      className={cn(
        "gs-glass flex min-h-11 items-center gap-3 px-3.5 py-1.5 text-left shadow-panel hover:border-accent/60",
        open && "border-accent/60",
        className
      )}
    >
      <span className="text-sm text-fog-300">
        <span className="gs-num text-fog-50">{lines.length}</span> parts
      </span>
      <span className="h-4 w-px bg-ink-500" aria-hidden="true" />
      <span className="text-sm">
        <span className="gs-num font-semibold text-fog-50">{money(total)}</span>{" "}
        <span className="text-xs text-fog-500">
          {allSourced ? "MSRP" : "estimate"}
          {base ? "" : ", parts only"}
        </span>
      </span>
      {check ? (
        <>
          <span className="h-4 w-px bg-ink-500" aria-hidden="true" />
          <span className="flex items-center gap-1.5 text-xs text-warn">
            <span
              className="h-1.5 w-1.5 rounded-full bg-warn"
              aria-hidden="true"
            />
            {check} to check
          </span>
        </>
      ) : null}
    </button>
  );
}

/** Reset view, explode, and one menu for every other view tool. */
export function ViewCluster({
  stage,
  compact,
}: {
  stage: RefObject<HTMLElement | null>;
  compact?: boolean;
}) {
  const spin = useStore((s) => s.spin);
  const labels = useStore((s) => s.labels);
  const markers = useStore((s) => s.markers);
  const beams = useStore((s) => s.beams);
  const quality = useStore((s) => s.quality);
  const previewing = useStore((s) => !!s.preview);
  const hasEmitters = useStore((s) =>
    selectShown(s).assembly.parts.some((p) => p.emitters?.length)
  );
  const fs = useFullscreen(stage);
  const st = useStore.getState();
  return (
    <div className="gs-glass pointer-events-auto flex items-center gap-1 px-1.5 py-1 shadow-panel">
      <Tooltip label="Reset view">
        <Button
          size="icon"
          variant="ghost"
          aria-label="Reset view"
          onClick={() => st.setView("hero")}
        >
          <RotateCcw size={17} />
        </Button>
      </Tooltip>
      {compact ? null : <ExplodeSlider compact className="px-1" />}
      <Menu modal={false}>
        <Tooltip label="View options">
          <MenuTrigger asChild>
            <Button size="icon" variant="ghost" aria-label="View options">
              <SlidersHorizontal size={17} />
            </Button>
          </MenuTrigger>
        </Tooltip>
        <MenuContent align="end" className="gs-scroll max-h-[70dvh] w-64">
          {compact ? (
            <div className="px-2.5 py-1">
              <ExplodeSlider />
            </div>
          ) : null}
          <MenuLabel>Camera</MenuLabel>
          {VIEWS.map((v) => (
            <MenuItem key={v.id} onSelect={() => st.setView(v.id)}>
              <span className="w-4" aria-hidden="true" />
              {v.label}
            </MenuItem>
          ))}
          <MenuSeparator />
          <MenuCheck checked={spin} onCheckedChange={() => st.toggle("spin")}>
            Turntable spin
          </MenuCheck>
          <MenuCheck
            checked={labels}
            onCheckedChange={() => st.toggle("labels")}
          >
            Part labels
          </MenuCheck>
          <MenuCheck
            checked={markers}
            onCheckedChange={() => st.toggle("markers")}
          >
            Slot markers
          </MenuCheck>
          {hasEmitters ? (
            <MenuCheck
              checked={beams}
              onCheckedChange={() => st.toggle("beams")}
            >
              Lights and lasers on
            </MenuCheck>
          ) : null}
          <MenuCheck
            checked={previewing}
            onCheckedChange={() => compareWithStock()}
          >
            Compare with stock
          </MenuCheck>
          <MenuSeparator />
          <MenuLabel>Quality</MenuLabel>
          <MenuRadio
            value={quality}
            onValueChange={(q) => st.setQuality(q as Quality)}
            options={QUALITY}
          />
          <MenuSeparator />
          {fs.supported ? (
            <MenuItem onSelect={() => void fs.toggle()}>
              <span className="w-4" aria-hidden="true" />
              {fs.active ? "Exit fullscreen" : "Fullscreen"}
            </MenuItem>
          ) : null}
          <MenuItem onSelect={() => void takeScreenshot()}>
            <span className="w-4" aria-hidden="true" />
            Screenshot
          </MenuItem>
        </MenuContent>
      </Menu>
    </div>
  );
}

/** The firearm browser as a large panel over the stage; it closes when a firearm is picked. */
export function FirearmOverlay({ variant }: { variant: "panel" | "sheet" }) {
  const open = usePageUi((s) => s.browserOpen);
  const setOpen = usePageUi((s) => s.setBrowserOpen);
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !e.defaultPrevented && !typingIn(e.target))
        setOpen(false);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [open, setOpen]);
  if (!open) return null;
  return (
    <section
      aria-label="Choose a firearm"
      className={cn(
        "gs-glass z-40 flex flex-col bg-ink-850/97 shadow-panel",
        variant === "panel"
          ? "absolute inset-y-3 left-1/2 w-[min(760px,calc(100%-1.5rem))] -translate-x-1/2"
          : "fixed inset-x-0 bottom-0 top-14 rounded-b-none"
      )}
    >
      <header className="flex items-center gap-3 border-b border-ink-600/70 py-2 pl-4 pr-2">
        <h2 className="flex-1 font-display text-lg font-semibold tracking-wide text-fog-50">
          Choose a firearm
        </h2>
        <Button
          size="icon"
          variant="ghost"
          aria-label="Close"
          onClick={() => setOpen(false)}
        >
          <X size={18} />
        </Button>
      </header>
      <FirearmBrowser />
    </section>
  );
}
