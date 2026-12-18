"use client";

import {
  Bookmark,
  Camera,
  Home,
  LayoutDashboard,
  LayoutPanelLeft,
  MessageSquareText,
  RotateCcw,
  Share2,
  SplitSquareHorizontal,
} from "lucide-react";
import { useId } from "react";
import { type Quality, selectShown, useStore } from "../../../state/store";
import { cn } from "../../kit/cn";
import { Switch } from "../../kit/switch";
import { useNav } from "../../nav";
import { ProfileButton } from "../../profile/ProfileButton";
import { tour } from "../../tour";
import { useDimensionLinesAvailable } from "../DimensionLines";
import { ExplodeSlider } from "../ExplodeSlider";
import { compareWithStock, QUALITY, takeScreenshot } from "../Toolbar";
import { usePageUi } from "../uiState";

function Row({
  label,
  Icon,
  onClick,
  disabled,
  anchor,
}: {
  label: string;
  Icon: typeof Bookmark;
  onClick(): void;
  disabled?: boolean;
  anchor?: Parameters<typeof tour>[0];
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      {...(anchor ? tour(anchor) : {})}
      className="flex min-h-12 w-full items-center gap-3 rounded-lg px-3 text-left text-[15px] text-fog-100 active:bg-ink-700 disabled:opacity-40"
    >
      <Icon size={19} className="shrink-0 text-fog-400" aria-hidden="true" />
      {label}
    </button>
  );
}

function Toggle({
  label,
  checked,
  onChange,
  disabled,
  hint,
}: {
  label: string;
  checked: boolean;
  onChange(): void;
  disabled?: boolean;
  hint?: string;
}) {
  const id = useId();
  return (
    <div className="px-3">
      <div className="flex min-h-12 items-center justify-between gap-3">
        <label
          htmlFor={id}
          className={cn("text-[15px] text-fog-100", disabled && "text-fog-500")}
        >
          {label}
        </label>
        <Switch
          id={id}
          checked={checked}
          disabled={disabled}
          aria-describedby={hint ? `${id}-hint` : undefined}
          onCheckedChange={onChange}
        />
      </div>
      {hint ? (
        <p id={`${id}-hint`} className="-mt-1 pb-2 text-xs text-fog-500">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

/** Everything that is not a main destination: build actions, view settings, other pages. */
export function MoreSheetBody() {
  const ready = useStore((s) => s.status === "ready" && !!s.build);
  const labels = useStore((s) => s.labels);
  const markers = useStore((s) => s.markers);
  const showDims = usePageUi((s) => s.showDimensions);
  const dimsAvail = useDimensionLinesAvailable();
  const beams = useStore((s) => s.beams);
  const spin = useStore((s) => s.spin);
  const quality = useStore((s) => s.quality);
  const previewing = useStore((s) => !!s.preview);
  const hasEmitters = useStore((s) =>
    selectShown(s).assembly.parts.some((p) => p.emitters?.length)
  );
  const nav = useNav();
  const st = useStore.getState();
  const ui = usePageUi.getState();
  const dialog = (d: "saved" | "share" | "assistant") => {
    // one change, so the view count (and browser history) stays level
    usePageUi.setState({ phoneSheet: null, dialog: d });
  };
  return (
    <div className="space-y-4 px-2 pb-8">
      <ProfileButton compact />
      <section>
        <Row
          label="Save build"
          Icon={Bookmark}
          anchor="save"
          disabled={!ready}
          onClick={() => dialog("saved")}
        />
        <Row
          label="Share build"
          Icon={Share2}
          anchor="share"
          disabled={!ready}
          onClick={() => dialog("share")}
        />
        <Row
          label="Saved builds and compare"
          Icon={SplitSquareHorizontal}
          disabled={!ready}
          onClick={() => dialog("saved")}
        />
        <Row
          label="Reset to stock"
          Icon={RotateCcw}
          disabled={!ready}
          onClick={() => {
            st.resetBuild();
            st.notify("Build reset to the firearm's stock configuration.");
            usePageUi.setState({ phoneSheet: null });
          }}
        />
        <Row
          label="Ask the assistant"
          Icon={MessageSquareText}
          onClick={() => dialog("assistant")}
        />
      </section>
      <section className="rounded-xl bg-ink-800 py-2">
        <h3 className="gs-eyebrow px-3 pb-1">View</h3>
        <div className="px-3">
          <ExplodeSlider />
        </div>
        <Toggle
          label="Turntable spin"
          checked={spin}
          onChange={() => st.toggle("spin")}
        />
        <Toggle
          label="Part labels"
          checked={labels}
          onChange={() => st.toggle("labels")}
        />
        <Toggle
          label="Show dimensions on the model"
          checked={showDims}
          disabled={!dimsAvail.ok}
          hint={dimsAvail.ok ? undefined : dimsAvail.reason}
          onChange={() => ui.setShowDimensions(!showDims)}
        />
        <Toggle
          label="Slot markers"
          checked={markers}
          onChange={() => st.toggle("markers")}
        />
        {hasEmitters ? (
          <Toggle
            label="Lights and lasers on"
            checked={beams}
            onChange={() => st.toggle("beams")}
          />
        ) : null}
        <Toggle
          label="Compare with stock"
          checked={previewing}
          onChange={compareWithStock}
        />
        <fieldset
          className="flex min-w-0 items-center gap-1 px-3 pt-1"
          aria-label="Render quality"
        >
          <span className="mr-auto text-[15px] text-fog-100">Quality</span>
          {QUALITY.map((q) => (
            <button
              key={q.value}
              type="button"
              aria-pressed={quality === q.value}
              onClick={() => st.setQuality(q.value as Quality)}
              className={cn(
                "min-h-10 rounded-full border px-3 text-sm",
                quality === q.value
                  ? "border-accent bg-accent/15 text-fog-50"
                  : "border-ink-500 text-fog-300"
              )}
            >
              {q.label}
            </button>
          ))}
        </fieldset>
        <Row
          label="Screenshot"
          Icon={Camera}
          onClick={() => {
            usePageUi.setState({ phoneSheet: null });
            void takeScreenshot();
          }}
        />
      </section>
      <section>
        <Row
          label="Detailed view"
          Icon={LayoutPanelLeft}
          onClick={() => ui.setLayout("detailed")}
        />
        <Row
          label="Retailer dashboard"
          Icon={LayoutDashboard}
          onClick={() => nav.go("dashboard")}
        />
        <Row label="Home" Icon={Home} onClick={() => nav.go("home")} />
      </section>
    </div>
  );
}
