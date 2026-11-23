"use client";

import {
  Crosshair,
  Ellipsis,
  LayoutGrid,
  Receipt,
  Search,
  Video,
} from "lucide-react";
import { useEffect, useState } from "react";
import { getFirearm } from "../../../catalog";
import { bridge } from "../../../scene/bridge";
import { useStore } from "../../../state/store";
import { money } from "../../format";
import { useStoreName } from "../../kit/brand";
import { cn } from "../../kit/cn";
import { tour } from "../../tour";
import { summarize } from "../BuildPanel";
import { groupLabel } from "../categories";
import { DetailsPanel } from "../DetailsPanel";
import { DimensionsSummary } from "../Dimensions";
import { SummaryContent } from "../Drawer";
import { SearchSheet } from "../SearchSheet";
import { FirearmOverlay } from "../SimpleControls";
import { Stage } from "../Stage";
import { BackButton } from "../shared";
import { usePageUi } from "../uiState";
import { GestureHint, ViewChips, ZoomButtons } from "../ViewControls";
import { BottomSheet, STAGE_INSETS } from "./BottomSheet";
import { MoreSheetBody } from "./MoreSheet";
import { CategoryTiles, PartsSheetBody } from "./PartsSheet";

/** Bottom bar height without the safe-area inset (px); mirrored in the page's CSS variables. */
export const BAR_PX = 64;

function SheetHeader({
  title,
  back = true,
  right,
}: {
  title: string;
  back?: boolean;
  right?: React.ReactNode;
}) {
  return (
    <div className="flex min-h-12 items-center gap-1 px-2 pb-1">
      {back ? <BackButton /> : null}
      <h2 className="min-w-0 flex-1 truncate px-1 font-display text-lg font-semibold tracking-wide text-fog-50">
        {title}
      </h2>
      {right}
    </div>
  );
}

/** The one sheet that is open, if any. Content mounts only while it is open. */
function Sheets({ landscape }: { landscape: boolean }) {
  const drawer = usePageUi((s) => s.drawer);
  const phoneSheet = usePageUi((s) => s.phoneSheet);
  const snap = usePageUi((s) => s.snap);
  const setSnap = usePageUi((s) => s.setSnap);
  const close = () =>
    usePageUi.setState({
      drawer: null,
      phoneSheet: null,
      optionDetails: null,
      cameFromChooser: false,
    });

  if (phoneSheet === "categories")
    return (
      <BottomSheet
        key="categories"
        label="Parts"
        snap={snap === "full" ? "full" : "half"}
        snaps={["half", "full"]}
        onSnap={setSnap}
        onDismiss={close}
        landscape={landscape}
        header={<SheetHeader title="Choose what to change" />}
      >
        <CategoryTiles />
      </BottomSheet>
    );
  if (phoneSheet === "more")
    return (
      <BottomSheet
        key="more"
        label="More"
        snap={snap === "full" ? "full" : "half"}
        snaps={["half", "full"]}
        onSnap={setSnap}
        onDismiss={close}
        landscape={landscape}
        header={<SheetHeader title="More" />}
      >
        <MoreSheetBody />
      </BottomSheet>
    );
  if (!drawer) return null;
  if (drawer.kind === "group")
    return (
      <BottomSheet
        key="parts"
        label={groupLabel(drawer.group)}
        snap={snap}
        onSnap={setSnap}
        onDismiss={close}
        landscape={landscape}
        header={
          <SheetHeader
            title={groupLabel(drawer.group)}
            right={
              <button
                type="button"
                onClick={() => setSnap(snap === "peek" ? "full" : "peek")}
                className="min-h-11 rounded-md px-3 text-sm text-accent active:bg-ink-700"
              >
                {snap === "peek" ? "All choices" : "Show model"}
              </button>
            }
          />
        }
      >
        <PartsSheetBody
          group={drawer.group}
          slotId={drawer.slot}
          snap={landscape ? "full" : snap}
        />
      </BottomSheet>
    );
  return (
    <BottomSheet
      key={drawer.kind}
      label={drawer.kind === "summary" ? "Your build" : "Details"}
      snap={snap === "peek" ? "half" : snap}
      snaps={["half", "full"]}
      onSnap={setSnap}
      onDismiss={close}
      landscape={landscape}
      header={
        <SheetHeader
          title={drawer.kind === "summary" ? "Your build" : "Details"}
        />
      }
    >
      {drawer.kind === "summary" ? <SummaryContent /> : <DetailsPanel />}
    </BottomSheet>
  );
}

function BarButton({
  label,
  active,
  onClick,
  children,
  anchor,
}: {
  label: string;
  active?: boolean;
  onClick(): void;
  children: React.ReactNode;
  anchor?: Parameters<typeof tour>[0];
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      {...(anchor ? tour(anchor) : {})}
      className={cn(
        "flex min-h-14 min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-lg text-[12px] font-medium transition-colors active:bg-ink-700",
        active ? "text-accent" : "text-fog-300"
      )}
    >
      {children}
      {label}
    </button>
  );
}

/** Five destinations in the thumb zone. */
function BottomBar() {
  const drawer = usePageUi((s) => s.drawer);
  const phoneSheet = usePageUi((s) => s.phoneSheet);
  const browserOpen = usePageUi((s) => s.browserOpen);
  const ui = usePageUi.getState();
  const partsOpen =
    phoneSheet === "categories" ||
    drawer?.kind === "group" ||
    drawer?.kind === "details";
  return (
    <nav
      aria-label="Configurator"
      className="absolute inset-x-0 bottom-0 z-50 flex items-start gap-1 border-t border-ink-600 bg-ink-900 px-2 pt-1"
      style={{
        height: "var(--gs-bottom-bar)",
        paddingBottom: "env(safe-area-inset-bottom)",
      }}
    >
      <BarButton
        label="Firearm"
        active={browserOpen}
        onClick={() => ui.setBrowserOpen(!browserOpen)}
      >
        <Crosshair size={22} aria-hidden="true" />
      </BarButton>
      <BarButton
        label="Parts"
        anchor="categories"
        active={partsOpen}
        onClick={() =>
          partsOpen
            ? usePageUi.setState({
                drawer: null,
                phoneSheet: null,
                optionDetails: null,
                cameFromChooser: false,
              })
            : ui.setPhoneSheet("categories")
        }
      >
        <LayoutGrid size={22} aria-hidden="true" />
      </BarButton>
      <BarButton
        label="Build"
        active={drawer?.kind === "summary"}
        onClick={() =>
          ui.setDrawer(drawer?.kind === "summary" ? null : { kind: "summary" })
        }
      >
        <Receipt size={22} aria-hidden="true" />
      </BarButton>
      <BarButton
        label="Search"
        anchor="search"
        onClick={() => ui.setSearchOpen(true)}
      >
        <Search size={22} aria-hidden="true" />
      </BarButton>
      <BarButton
        label="More"
        anchor="more"
        active={phoneSheet === "more"}
        onClick={() => ui.setPhoneSheet(phoneSheet === "more" ? null : "more")}
      >
        <Ellipsis size={22} aria-hidden="true" />
      </BarButton>
    </nav>
  );
}

/** Firearm name (opens the browser) and a one-line build summary (opens the build). */
function TopLeft() {
  const build = useStore((s) => s.build);
  const def = useStore((s) => s.def);
  const firearm = getFirearm(build?.firearmId);
  if (!def || !build) return null;
  const { lines, total, allSourced, base, counts } = summarize(def, build);
  const check = counts.UNVERIFIED + counts.INCOMPATIBLE;
  const ui = usePageUi.getState();
  return (
    <div
      data-keep-clear=""
      className="pointer-events-auto flex min-w-0 flex-col items-start gap-1"
    >
      <button
        type="button"
        {...tour("firearm-name")}
        onClick={() => ui.setBrowserOpen(true)}
        className="max-w-full truncate rounded-lg bg-ink-900/85 px-3 py-2 text-left font-display text-[15px] font-medium text-fog-50 active:bg-ink-700"
      >
        {firearm ? `${firearm.brand} ${firearm.model}` : def.name}
      </button>
      {firearm ? (
        <DimensionsSummary
          firearm={firearm}
          className="max-w-full truncate rounded-lg bg-ink-900/85 px-3 py-1 text-[11px] text-fog-400 empty:hidden"
        />
      ) : null}
      <button
        type="button"
        {...tour("summary")}
        onClick={() => ui.setDrawer({ kind: "summary" })}
        className="max-w-full truncate whitespace-nowrap rounded-lg bg-ink-900/85 px-3 py-1.5 text-left text-xs text-fog-300 active:bg-ink-700"
        aria-label={`Your build: ${lines.length} parts, ${money(total)}, ${check} to check`}
      >
        {lines.length} parts ·{" "}
        <span className="gs-num text-fog-50">{money(total)}</span>{" "}
        {allSourced ? "MSRP" : "est."}
        {base ? "" : " parts only"}
        {check ? <span className="text-warn"> · {check} to check</span> : null}
      </button>
    </div>
  );
}

/** The phone version: the model full screen, floating controls, a bottom bar and one sheet. */
export function PhoneView({ landscape }: { landscape: boolean }) {
  const sheetUp = usePageUi((s) => !!s.drawer || !!s.phoneSheet);
  // at peek the model stays in view above the sheet, and so do the zoom controls
  const peek = usePageUi(
    (s) => s.drawer?.kind === "group" && s.snap === "peek"
  );
  const [views, setViews] = useState(false);
  const portraitSheet = sheetUp && !landscape && !peek;
  // a retailer's own name shows over the model; the phone version has no header for it
  const storeName = useStoreName();

  // the chat tab hides while any sheet is up: even at peek it sat on the last option card
  const sheetHeight = usePageUi((s) =>
    s.searchOpen || s.browserOpen || s.dialog
      ? "full"
      : s.drawer || s.phoneSheet
        ? landscape
          ? "full"
          : s.drawer?.kind === "group" && s.snap === "peek"
            ? "peek"
            : s.snap === "full"
              ? "full"
              : "half"
        : null
  );
  useEffect(() => {
    const html = document.documentElement;
    if (sheetHeight) html.setAttribute("data-gs-sheet", sheetHeight);
    else html.removeAttribute("data-gs-sheet");
    return () => html.removeAttribute("data-gs-sheet");
  }, [sheetHeight]);

  useEffect(() => {
    bridge.setInsets(STAGE_INSETS);
    return () => bridge.setInsets({ top: 84, right: 0, bottom: 108, left: 0 });
  }, []);

  return (
    <main className="absolute inset-0">
      <h1 className="sr-only">Configurator</h1>
      <Stage
        layout="phone"
        variant="simple"
        className="absolute inset-x-0 top-0 touch-none"
        style={{ bottom: "var(--gs-bottom-bar)" }}
        overlay={() => (
          <>
            <div
              className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-2 px-3"
              style={{ paddingTop: "max(12px, env(safe-area-inset-top))" }}
            >
              <TopLeft />
              <div
                data-keep-clear=""
                className="flex max-w-[44%] shrink-0 flex-col items-end gap-1"
              >
                {storeName ? (
                  <span className="flex max-w-full items-center gap-1.5 rounded bg-ink-900/85 px-2 py-1 font-display text-[11px] font-semibold uppercase tracking-[0.14em] text-fog-50">
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                    />
                    <span className="truncate">{storeName}</span>
                  </span>
                ) : null}
                <span className="rounded bg-ink-900/85 px-2 py-1 font-display text-[10px] font-medium uppercase tracking-[0.1em] text-fog-400">
                  Illustrative model
                </span>
              </div>
            </div>
            {views && !portraitSheet ? (
              <div className="absolute inset-x-0 top-[104px] z-20 px-3">
                <ViewChips big />
              </div>
            ) : null}
            {portraitSheet ? null : (
              <div
                className={cn(
                  "absolute z-20 flex items-center gap-1 rounded-full bg-ink-900/85 p-1",
                  // landscape is short: a row along the bottom left, clear of the chat tab on the right
                  landscape ? "bottom-3 left-3" : "right-2 flex-col"
                )}
                style={landscape ? undefined : { bottom: sheetUp ? 260 : 72 }}
                {...tour("zoom")}
              >
                <button
                  type="button"
                  aria-pressed={views}
                  aria-label="Camera views"
                  title="Camera views"
                  {...tour("view-controls")}
                  onClick={() => setViews((v) => !v)}
                  className={cn(
                    "grid h-12 w-12 place-items-center rounded-full active:bg-accent/30",
                    views ? "text-accent" : "text-fog-100"
                  )}
                >
                  <Video size={20} />
                </button>
                <ZoomButtons big vertical={!landscape} />
              </div>
            )}
            {portraitSheet || landscape ? null : (
              <div className="pointer-events-none absolute bottom-3 left-3 right-[100px] z-20 flex justify-center">
                <GestureHint phone />
              </div>
            )}
          </>
        )}
      />
      <BottomBar />
      <Sheets landscape={landscape} />
      <FirearmOverlay variant="full" />
      <SearchSheet trigger={false} />
    </main>
  );
}
