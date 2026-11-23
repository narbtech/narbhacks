"use client";

import {
  Bookmark,
  ChevronDown,
  Ellipsis,
  Home,
  LayoutDashboard,
  LayoutPanelLeft,
  MessageSquareText,
  RotateCcw,
  Share2,
  Sparkle,
  SplitSquareHorizontal,
} from "lucide-react";
import { getFirearm } from "../../catalog";
import { useStore } from "../../state/store";
import { Mark, Wordmark } from "../kit/brand";
import { Button } from "../kit/button";
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
} from "../kit/menu";
import { Tooltip } from "../kit/tooltip";
import { AppLink, useNav } from "../nav";
import { ProfileButton } from "../profile/ProfileButton";
import { tour } from "../tour";
import { DimensionsSummary } from "./Dimensions";
import { SearchBox } from "./SearchBox";
import { SearchSheet } from "./SearchSheet";
import { BackButton, typeLabel } from "./shared";
import { usePageUi } from "./uiState";
import { VariantPicker } from "./VariantPicker";

type Action = {
  id: string;
  label: string;
  Icon: typeof Bookmark;
  run(): void;
  needsBuild?: boolean;
};

function useActions() {
  const nav = useNav();
  const ui = usePageUi.getState();
  const reset = () => {
    useStore.getState().resetBuild();
    useStore
      .getState()
      .notify("Build reset to the firearm's stock configuration.");
  };
  const all = {
    save: {
      id: "save",
      label: "Save build",
      Icon: Bookmark,
      run: () => ui.setDialog("saved"),
      needsBuild: true,
    },
    share: {
      id: "share",
      label: "Share build",
      Icon: Share2,
      run: () => ui.setDialog("share"),
      needsBuild: true,
    },
    saved: {
      id: "saved",
      label: "Saved builds and compare",
      Icon: SplitSquareHorizontal,
      run: () => ui.setDialog("saved"),
      needsBuild: true,
    },
    reset: {
      id: "reset",
      label: "Reset to stock",
      Icon: RotateCcw,
      run: reset,
      needsBuild: true,
    },
    ask: {
      id: "ask",
      label: "Ask the assistant",
      Icon: MessageSquareText,
      run: () => ui.setDialog("assistant"),
    },
    dashboard: {
      id: "dashboard",
      label: "Retailer dashboard",
      Icon: LayoutDashboard,
      run: () => nav.go("dashboard"),
    },
    home: { id: "home", label: "Home", Icon: Home, run: () => nav.go("home") },
    detailed: {
      id: "detailed",
      label: "Detailed view",
      Icon: LayoutPanelLeft,
      run: () => usePageUi.getState().setLayout("detailed"),
    },
    simple: {
      id: "simple",
      label: "Simple view",
      Icon: Sparkle,
      run: () => usePageUi.getState().setLayout("simple"),
    },
  } satisfies Record<string, Action>;
  return all;
}

function MoreMenu({ items, ready }: { items: Action[]; ready: boolean }) {
  return (
    // not modal: a dialog opened from an item must not inherit the menu's locked page
    <Menu modal={false}>
      <Tooltip label="More">
        <MenuTrigger asChild>
          <Button
            size="icon"
            variant="ghost"
            aria-label="More"
            {...tour("more")}
          >
            <Ellipsis size={18} />
          </Button>
        </MenuTrigger>
      </Tooltip>
      <MenuContent
        align="end"
        className="w-60"
        // a dialog opened from here manages focus itself; returning focus to the trigger would pop its tooltip over it
        onCloseAutoFocus={(e) => e.preventDefault()}
      >
        {items.map((a, i) =>
          a.id === "-" ? (
            // biome-ignore lint/suspicious/noArrayIndexKey: separators have no identity
            <MenuSeparator key={`sep-${i}`} />
          ) : (
            <MenuItem
              key={a.id}
              disabled={a.needsBuild && !ready}
              onSelect={a.run}
            >
              <a.Icon size={15} aria-hidden="true" /> {a.label}
            </MenuItem>
          )
        )}
      </MenuContent>
    </Menu>
  );
}

const SEP: Action = { id: "-", label: "", Icon: Ellipsis, run: () => {} };

/** Header Back: closes the top open view; with none open, returns to the home page. */
function PageBack({ compact }: { compact?: boolean }) {
  const nav = useNav();
  return (
    <BackButton
      label={compact ? "Back" : "Back"}
      onClick={() => {
        if (!usePageUi.getState().back()) nav.go("home");
      }}
    />
  );
}

/** The firearm on screen: its name opens the firearm browser; the variant picker sits beside it. */
function FirearmName() {
  const build = useStore((s) => s.build);
  const def = useStore((s) => s.def);
  const firearm = getFirearm(build?.firearmId);
  if (!build) return null;
  const name = firearm
    ? `${firearm.brand} ${firearm.model}`
    : (def?.name ?? "");
  return (
    <div className="flex min-w-0 items-center gap-2">
      <button
        type="button"
        onClick={() => usePageUi.getState().browse()}
        {...tour("firearm-name")}
        aria-label={`${name}. Choose another firearm`}
        className="flex min-h-10 min-w-0 items-center gap-1.5 rounded-md px-2 text-left hover:bg-ink-700"
      >
        <span className="truncate font-display text-base font-medium text-fog-50">
          {name}
        </span>
        <ChevronDown
          size={15}
          className="shrink-0 text-fog-500"
          aria-hidden="true"
        />
      </button>
      {firearm ? (
        <VariantPicker
          firearm={firearm}
          className="hidden shrink xl:inline-flex"
        />
      ) : null}
      {firearm ? (
        <DimensionsSummary
          firearm={firearm}
          className="hidden min-w-0 truncate text-xs text-fog-400 2xl:inline"
        />
      ) : null}
    </div>
  );
}

/** Brand, search, what is on screen, and the build actions; the layout decides how much shows. */
export function Header({
  compact,
  layout,
}: {
  compact?: boolean;
  layout: "simple" | "detailed";
}) {
  const build = useStore((s) => s.build);
  const def = useStore((s) => s.def);
  const ready = useStore((s) => s.status === "ready" && !!s.build);
  const a = useActions();
  const firearm = getFirearm(build?.firearmId);

  if (compact) {
    const items =
      layout === "simple"
        ? [
            a.save,
            a.share,
            a.saved,
            a.reset,
            SEP,
            a.ask,
            a.dashboard,
            a.home,
            SEP,
            a.detailed,
          ]
        : [a.saved, a.reset, SEP, a.ask, a.dashboard, a.home, SEP, a.simple];
    return (
      <header className="flex min-h-14 items-center gap-1 border-b border-ink-600/80 bg-ink-900/90 px-2">
        <PageBack compact />
        <AppLink
          to="home"
          aria-label="Home"
          className="mr-auto shrink-0 rounded-md"
        >
          <Mark />
        </AppLink>
        <SearchSheet />
        {layout === "detailed"
          ? [a.save, a.share].map((x) => (
              <Tooltip key={x.id} label={x.label}>
                <Button
                  size="icon"
                  variant="ghost"
                  {...tour(x.id === "save" ? "save" : "share")}
                  aria-label={x.label}
                  disabled={!ready}
                  onClick={x.run}
                >
                  <x.Icon size={18} />
                </Button>
              </Tooltip>
            ))
          : null}
        <MoreMenu items={items} ready={ready} />
      </header>
    );
  }

  if (layout === "simple") {
    return (
      <header className="relative z-30 flex min-h-14 items-center gap-3 border-b border-ink-600/80 bg-ink-900/90 px-3">
        <PageBack />
        <AppLink to="home" aria-label="Home" className="shrink-0 rounded-md">
          <Wordmark />
        </AppLink>
        <div className="w-[min(420px,30vw)] shrink-0" {...tour("search")}>
          <SearchBox layout="dropdown" />
        </div>
        <div className="flex min-w-0 flex-1 justify-center">
          <FirearmName />
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <Button
            size="sm"
            variant="ghost"
            disabled={!ready}
            onClick={a.save.run}
            {...tour("save")}
          >
            <Bookmark size={15} aria-hidden="true" /> Save
          </Button>
          <Button
            size="sm"
            variant="ghost"
            disabled={!ready}
            onClick={a.share.run}
            {...tour("share")}
          >
            <Share2 size={15} aria-hidden="true" /> Share
          </Button>
          <ProfileButton />
          <MoreMenu
            items={[
              a.saved,
              a.reset,
              SEP,
              a.ask,
              a.dashboard,
              a.home,
              SEP,
              a.detailed,
            ]}
            ready={ready}
          />
        </div>
      </header>
    );
  }

  const type = typeLabel(firearm?.type);
  const bar: Action[] = [a.save, a.saved, a.share, a.reset];
  return (
    <header className="relative z-30 flex min-h-14 items-center gap-3 border-b border-ink-600/80 bg-ink-900/90 px-3">
      <PageBack />
      <AppLink to="home" aria-label="Home" className="shrink-0 rounded-md">
        <Wordmark />
      </AppLink>
      <div className="h-7 w-px shrink-0 bg-ink-600" aria-hidden="true" />
      <div className="w-[200px] min-w-0 shrink xl:w-[240px]">
        {build ? (
          <>
            <p className="gs-eyebrow truncate text-[11px]">
              {firearm ? type : "Generic platform preview"}
            </p>
            <p className="truncate font-display text-base font-medium text-fog-50">
              {firearm ? `${firearm.brand} ${firearm.model}` : def?.name}
            </p>
          </>
        ) : null}
      </div>
      <div
        className="mx-auto min-w-[220px] max-w-[460px] flex-1"
        {...tour("search")}
      >
        <SearchBox layout="dropdown" />
      </div>
      <nav className="flex shrink-0 items-center text-sm" aria-label="Pages">
        <AppLink
          to="home"
          className="rounded-md px-2.5 py-2 text-fog-400 hover:text-fog-50"
        >
          Home
        </AppLink>
        <AppLink
          to="dashboard"
          className="flex items-center gap-1.5 rounded-md px-2.5 py-2 text-fog-400 hover:text-fog-50"
        >
          <LayoutDashboard size={14} aria-hidden="true" /> Dashboard
        </AppLink>
      </nav>
      <div className="flex shrink-0 items-center gap-0.5">
        {bar.map((x) => (
          <Tooltip key={x.id} label={x.label}>
            <Button
              size="sm"
              variant="ghost"
              disabled={!ready}
              onClick={x.run}
              aria-label={x.label}
              className="px-2.5"
              {...(x.id === "save"
                ? tour("save")
                : x.id === "share"
                  ? tour("share")
                  : {})}
            >
              <x.Icon size={15} aria-hidden="true" />
            </Button>
          </Tooltip>
        ))}
        <Tooltip label="Simple view">
          <Button
            size="sm"
            variant="ghost"
            onClick={a.simple.run}
            aria-label="Simple view"
            className="px-2.5"
          >
            <Sparkle size={15} aria-hidden="true" />
          </Button>
        </Tooltip>
        <ProfileButton />
        <Button
          size="sm"
          variant="primary"
          onClick={a.ask.run}
          className="ml-2"
        >
          <MessageSquareText size={15} aria-hidden="true" />
          Ask
        </Button>
      </div>
    </header>
  );
}
