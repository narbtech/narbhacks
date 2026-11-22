"use client";

import { Crosshair, Layers } from "lucide-react";
import { useEffect, useState } from "react";
import type { PlatformId } from "../contracts";
import { useStore } from "../state/store";
import { AssistantPanel } from "../ui/configurator/AssistantPanel";
import { BuildPanel } from "../ui/configurator/BuildPanel";
import { DetailsPanel } from "../ui/configurator/DetailsPanel";
import { FirearmBrowser } from "../ui/configurator/FirearmBrowser";
import { Header } from "../ui/configurator/Header";
import { LoadoutPanel } from "../ui/configurator/LoadoutPanel";
import { PartsPanel } from "../ui/configurator/PartsPanel";
import { SavedBuildsDialog } from "../ui/configurator/SavedBuildsDialog";
import { ScreenshotDialog } from "../ui/configurator/ScreenshotDialog";
import { ShareDialog } from "../ui/configurator/ShareDialog";
import { SimpleView } from "../ui/configurator/SimpleView";
import { Stage } from "../ui/configurator/Stage";
import { Toasts } from "../ui/configurator/Toasts";
import {
  type PhoneTab,
  type RightTab,
  usePageUi,
} from "../ui/configurator/uiState";
import { useBrandStyle } from "../ui/kit/brand";
import { cn } from "../ui/kit/cn";
import { Dialog } from "../ui/kit/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/kit/tabs";
import { TooltipProvider } from "../ui/kit/tooltip";

const DESKTOP = "(min-width: 1024px)";

function useIsDesktop() {
  const [desktop, setDesktop] = useState(() =>
    typeof window === "undefined" ? true : window.matchMedia(DESKTOP).matches
  );
  useEffect(() => {
    const mq = window.matchMedia(DESKTOP);
    const sync = () => setDesktop(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  return desktop;
}

/** Selecting a part brings its details forward, unless the customer is working in a list. */
function useSelectionFollowsDetails() {
  useEffect(
    () =>
      useStore.subscribe((s, prev) => {
        if (!s.selected || s.selected === prev.selected) return;
        const ui = usePageUi.getState();
        usePageUi.setState({
          itemId: null,
          rightTab: ui.rightTab === "build" ? "details" : ui.rightTab,
          phoneTab: ui.phoneTab === "build" ? "details" : ui.phoneTab,
        });
      }),
    []
  );
}

function LeftPanel() {
  const mode = usePageUi((s) => s.leftMode);
  const setMode = usePageUi((s) => s.setLeftMode);
  return (
    <aside
      className="gs-glass flex w-[300px] shrink-0 xl:w-[320px] 2xl:w-[340px] flex-col overflow-hidden"
      aria-label="Firearms and loadout"
    >
      <div
        className="grid grid-cols-2 gap-1 border-b border-ink-600 p-1.5"
        role="tablist"
        aria-label="Left panel"
      >
        {(
          [
            { id: "firearms", label: "Firearms", Icon: Crosshair },
            { id: "loadout", label: "Loadout", Icon: Layers },
          ] as const
        ).map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={mode === id}
            onClick={() => setMode(id)}
            className={cn(
              "flex min-h-10 items-center justify-center gap-2 rounded-md font-display text-sm font-medium tracking-wide text-fog-400 transition-colors hover:text-fog-100",
              mode === id && "bg-ink-700 text-fog-50"
            )}
          >
            <Icon
              size={15}
              className={mode === id ? "text-accent" : undefined}
              aria-hidden="true"
            />
            {label}
          </button>
        ))}
      </div>
      {mode === "firearms" ? <FirearmBrowser /> : <LoadoutPanel />}
    </aside>
  );
}

function RightPanel() {
  const tab = usePageUi((s) => s.rightTab);
  const setTab = usePageUi((s) => s.setRightTab);
  return (
    <aside
      className="gs-glass flex w-[320px] shrink-0 xl:w-[340px] 2xl:w-[360px] flex-col overflow-hidden"
      aria-label="Build, details and parts"
    >
      <Tabs
        value={tab}
        onValueChange={(v) => setTab(v as RightTab)}
        className="flex min-h-0 flex-1 flex-col"
      >
        <TabsList className="px-1.5">
          <TabsTrigger value="build">Build</TabsTrigger>
          <TabsTrigger value="details">Details</TabsTrigger>
          <TabsTrigger value="parts">Parts</TabsTrigger>
        </TabsList>
        <TabsContent value="build" className="gs-scroll min-h-0 flex-1">
          <BuildPanel />
        </TabsContent>
        <TabsContent value="details" className="gs-scroll min-h-0 flex-1">
          <DetailsPanel />
        </TabsContent>
        <TabsContent value="parts" className="gs-scroll min-h-0 flex-1">
          <PartsPanel />
        </TabsContent>
      </Tabs>
    </aside>
  );
}

const PHONE_TABS: { id: PhoneTab; label: string }[] = [
  { id: "firearms", label: "Firearms" },
  { id: "loadout", label: "Loadout" },
  { id: "build", label: "Build" },
  { id: "details", label: "Details" },
  { id: "parts", label: "Parts" },
];

function PhonePanels() {
  const tab = usePageUi((s) => s.phoneTab);
  const setTab = usePageUi((s) => s.setPhoneTab);
  return (
    <Tabs
      value={tab}
      onValueChange={(v) => setTab(v as PhoneTab)}
      className="flex min-h-0 flex-1 flex-col bg-ink-850"
    >
      <TabsList>
        {PHONE_TABS.map((t) => (
          <TabsTrigger key={t.id} value={t.id} className="px-1 text-[13px]">
            {t.label}
          </TabsTrigger>
        ))}
      </TabsList>
      <TabsContent value="firearms" className="flex min-h-0 flex-1 flex-col">
        <FirearmBrowser />
      </TabsContent>
      <TabsContent value="loadout" className="flex min-h-0 flex-1 flex-col">
        <LoadoutPanel />
      </TabsContent>
      <TabsContent value="build" className="gs-scroll min-h-0 flex-1">
        <BuildPanel />
      </TabsContent>
      <TabsContent value="details" className="gs-scroll min-h-0 flex-1">
        <DetailsPanel />
      </TabsContent>
      <TabsContent value="parts" className="gs-scroll min-h-0 flex-1">
        <PartsPanel />
      </TabsContent>
    </Tabs>
  );
}

function Dialogs() {
  const dialog = usePageUi((s) => s.dialog);
  const close = (open: boolean) => {
    if (!open) usePageUi.setState({ dialog: null });
  };
  return (
    <>
      {dialog === "saved" ? (
        <SavedBuildsDialog open onOpenChange={close} />
      ) : null}
      {dialog === "share" ? <ShareDialog open onOpenChange={close} /> : null}
      <Dialog
        open={dialog === "assistant"}
        onOpenChange={close}
        side="right"
        title="Ask about this build"
        description="Questions about parts, fit and where to buy."
      >
        <AssistantPanel />
      </Dialog>
      <ScreenshotDialog />
    </>
  );
}

/** The 3D configurator: browse firearms, fit parts, read the facts, find where to buy. */
export default function ConfiguratorPage() {
  const brand = useBrandStyle();
  const desktop = useIsDesktop();
  const layout = usePageUi((s) => s.layout);
  useSelectionFollowsDetails();

  useEffect(() => {
    // start from the configurator's own view, not whatever the landing page left
    // slot markers belong to the detailed view; the simple view keeps them in its view options
    useStore.setState({
      spin: false,
      markers: usePageUi.getState().layout === "detailed",
      explode: 0,
    });
    void useStore
      .getState()
      .boot({ firearmId: "bcm-recce-16-mcmr", platform: "ar15" });
  }, []);

  // remember the firearm last opened on each platform, for parts found by search
  useEffect(() => {
    const note = (
      b: { platform: PlatformId; firearmId: string | null } | null
    ) => {
      if (!b?.firearmId) return;
      const ui = usePageUi.getState();
      if (ui.lastFirearm[b.platform] === b.firearmId) return;
      usePageUi.setState({
        lastFirearm: { ...ui.lastFirearm, [b.platform]: b.firearmId },
      });
    };
    note(useStore.getState().build);
    return useStore.subscribe((s, prev) => {
      if (s.build !== prev.build) note(s.build);
    });
  }, []);

  return (
    <TooltipProvider delayDuration={250}>
      <div
        style={brand}
        className="gs-root flex h-dvh flex-col overflow-hidden"
      >
        <Header compact={!desktop} layout={layout} />
        {layout === "simple" ? (
          <SimpleView desktop={desktop} />
        ) : desktop ? (
          <main className="flex min-h-0 flex-1 gap-3 p-3">
            <h1 className="sr-only">Configurator</h1>
            <LeftPanel />
            <Stage
              layout="desktop"
              className="min-w-0 flex-1 rounded-[var(--radius-panel)] border border-ink-600/80"
            />
            <RightPanel />
          </main>
        ) : (
          <main className="flex min-h-0 flex-1 flex-col">
            <h1 className="sr-only">Configurator</h1>
            <Stage layout="phone" className="h-[48dvh] shrink-0" />
            <PhonePanels />
          </main>
        )}
        <Dialogs />
        <Toasts />
      </div>
    </TooltipProvider>
  );
}
