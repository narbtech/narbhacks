"use client";

import { X } from "lucide-react";
import { useEffect } from "react";
import { getFirearm } from "../../catalog";
import { useStore } from "../../state/store";
import { Button } from "../kit/button";
import { cn } from "../kit/cn";
import { BuildPanel } from "./BuildPanel";
import { type GroupId, groupLabel, groupsFor } from "./categories";
import { DetailsPanel } from "./DetailsPanel";
import { Dimensions } from "./Dimensions";
import { FindPanel } from "./FindPanel";
import { FinishSwatches } from "./FinishSwatches";
import { ListedNotice } from "./ListedNotice";
import { Supplies } from "./LoadoutPanel";
import { ShopButton } from "./ShopDialog";
import { SlotOptions } from "./SlotOptions";
import { BackButton, firearmTarget } from "./shared";
import { usePageUi } from "./uiState";
import { VariantPicker } from "./VariantPicker";

/**
 * The simple view's one drawer: on the right on wide screens, a bottom sheet
 * on phones. It holds a category's slots, the build summary, or the details
 * of a supply item.
 */
export function Drawer({ variant }: { variant: "side" | "sheet" }) {
  const drawer = usePageUi((s) => s.drawer);
  const setDrawer = usePageUi((s) => s.setDrawer);

  // tell fixed corner controls (the chat tab) how much of the right edge the
  // side drawer covers, so they move clear of it instead of sitting on it
  const sideOpen = variant === "side" && drawer !== null;
  useEffect(() => {
    if (!sideOpen) return;
    const root = document.documentElement;
    root.style.setProperty("--gs-right-panel", "392px");
    // moved left it would land on the category bar, so it also rises above it
    root.style.setProperty("--gs-chat-lift", "84px");
    return () => {
      root.style.removeProperty("--gs-right-panel");
      root.style.removeProperty("--gs-chat-lift");
    };
  }, [sideOpen]);

  if (!drawer) return null;
  const title =
    drawer.kind === "group"
      ? groupLabel(drawer.group)
      : drawer.kind === "summary"
        ? "Your build"
        : "Details";

  return (
    <aside
      aria-label={title}
      className={cn(
        "gs-glass z-30 flex flex-col bg-ink-850/95 shadow-panel",
        variant === "side"
          ? "absolute bottom-3 right-3 top-3 w-[380px]"
          : "fixed inset-x-0 bottom-0 max-h-[68dvh] rounded-b-none border-b-0"
      )}
    >
      <header className="relative flex items-center gap-2 border-b border-ink-600/70 py-2 pl-3 pr-2">
        {variant === "sheet" ? (
          <span
            className="absolute left-1/2 top-1.5 h-1 w-10 -translate-x-1/2 rounded-full bg-ink-500"
            aria-hidden="true"
          />
        ) : null}
        <BackButton />
        <h2 className="min-w-0 flex-1 truncate font-display text-lg font-semibold tracking-wide text-fog-50">
          {title}
        </h2>
        <Button
          size="icon"
          variant="ghost"
          aria-label="Close"
          onClick={() => setDrawer(null)}
        >
          <X size={18} />
        </Button>
      </header>
      <div className="gs-scroll min-h-0 flex-1">
        {drawer.kind === "group" ? (
          <GroupContent group={drawer.group} openSlot={drawer.slot} />
        ) : drawer.kind === "summary" ? (
          <SummaryContent />
        ) : (
          <DetailsPanel />
        )}
      </div>
    </aside>
  );
}

function GroupContent({
  group,
  openSlot,
}: {
  group: GroupId;
  openSlot: string | null;
}) {
  const def = useStore((s) => s.def);
  const setDrawer = usePageUi((s) => s.setDrawer);
  if (group === "finish") {
    return (
      <div className="p-4">
        <FinishSwatches />
      </div>
    );
  }
  const slots = groupsFor(def).find((g) => g.id === group)?.slots ?? [];
  if (!slots.length)
    return (
      <p className="p-4 text-sm text-fog-400">
        Nothing to change here on this firearm.
      </p>
    );
  return (
    <div className="space-y-1 p-2">
      {slots.map((slot) => (
        <SlotOptions
          key={slot.id}
          slot={slot}
          open={openSlot === slot.id}
          onToggle={() =>
            setDrawer({
              kind: "group",
              group,
              slot: openSlot === slot.id ? null : slot.id,
            })
          }
        />
      ))}
    </div>
  );
}

export function SummaryContent() {
  const firearmId = useStore((s) => s.build?.firearmId);
  const firearm = getFirearm(firearmId);
  return (
    <div>
      <div className="border-b border-ink-600/70 px-4 py-3">
        <ShopButton />
        <p className="mt-1.5 text-xs text-fog-500">
          Opens the seller&rsquo;s own site in a new tab. Nothing is bought
          here.
        </p>
      </div>
      {firearm ? (
        <div className="space-y-2 border-b border-ink-600/70 px-4 py-3">
          <p className="font-display text-base font-medium text-fog-50">
            {firearm.brand} {firearm.model}
          </p>
          <VariantPicker firearm={firearm} />
          {firearm.status === "listed" ? (
            <ListedNotice firearm={firearm} />
          ) : null}
          <Dimensions firearm={firearm} className="pt-2" />
        </div>
      ) : null}
      <BuildPanel quiet />
      <div className="px-4 pb-2">
        <Supplies />
      </div>
      {firearm ? (
        <section className="px-4 py-4">
          <h3 className="gs-eyebrow mb-2">Find where to buy this firearm</h3>
          <FindPanel target={firearmTarget(firearm)} firearmId={firearm.id} />
          <p className="mt-3 text-xs text-fog-500">
            For a part, use Where to buy on its line above, or Shop this build.
          </p>
        </section>
      ) : null}
    </div>
  );
}
