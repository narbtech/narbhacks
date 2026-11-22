"use client";

import {
  Bookmark,
  Ellipsis,
  Home,
  LayoutDashboard,
  MessageSquareText,
  RotateCcw,
  Share2,
  SplitSquareHorizontal,
} from "lucide-react";
import { getFirearm } from "../../catalog";
import { useStore } from "../../state/store";
import { Wordmark } from "../kit/brand";
import { Button } from "../kit/button";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "../kit/menu";
import { Tooltip } from "../kit/tooltip";
import { AppLink, useNav } from "../nav";
import { SearchBox } from "./SearchBox";
import { SearchSheet } from "./SearchSheet";
import { typeLabel } from "./shared";
import { usePageUi } from "./uiState";

/** Brand, what is on screen, search, and the build-level actions. */
export function Header({ compact }: { compact?: boolean }) {
  const build = useStore((s) => s.build);
  const def = useStore((s) => s.def);
  const ready = useStore((s) => s.status === "ready" && !!s.build);
  const setDialog = usePageUi((s) => s.setDialog);
  const nav = useNav();
  const firearm = getFirearm(build?.firearmId);
  const type = typeLabel(firearm?.type);

  const actions = [
    {
      id: "save",
      label: "Save build",
      short: "Save",
      Icon: Bookmark,
      run: () => setDialog("saved"),
    },
    {
      id: "compare",
      label: "Compare saved builds",
      short: "Compare",
      Icon: SplitSquareHorizontal,
      run: () => setDialog("saved"),
    },
    {
      id: "share",
      label: "Share build",
      short: "Share",
      Icon: Share2,
      run: () => setDialog("share"),
    },
    {
      id: "reset",
      label: "Reset to stock",
      short: "Reset",
      Icon: RotateCcw,
      run: () => {
        useStore.getState().resetBuild();
        useStore
          .getState()
          .notify("Build reset to the firearm's stock configuration.");
      },
    },
  ];

  if (compact) {
    return (
      <header className="flex min-h-14 items-center gap-1 border-b border-ink-600/80 bg-ink-900/90 px-3">
        <AppLink
          to="home"
          aria-label="Home"
          className="mr-auto shrink-0 rounded-md"
        >
          <Wordmark />
        </AppLink>
        <SearchSheet />
        {actions
          .filter((a) => a.id === "save" || a.id === "share")
          .map(({ id, label, Icon, run }) => (
            <Tooltip key={id} label={label}>
              <Button
                size="icon"
                variant="ghost"
                aria-label={label}
                disabled={!ready}
                onClick={run}
              >
                <Icon size={18} />
              </Button>
            </Tooltip>
          ))}
        <Menu>
          <MenuTrigger asChild>
            <Button size="icon" variant="ghost" aria-label="More actions">
              <Ellipsis size={18} />
            </Button>
          </MenuTrigger>
          <MenuContent align="end">
            {actions
              .filter((a) => a.id === "compare" || a.id === "reset")
              .map(({ id, label, Icon, run }) => (
                <MenuItem key={id} disabled={!ready} onSelect={run}>
                  <Icon size={15} aria-hidden="true" /> {label}
                </MenuItem>
              ))}
            <MenuItem onSelect={() => nav.go("home")}>
              <Home size={15} aria-hidden="true" /> Home
            </MenuItem>
            <MenuItem onSelect={() => nav.go("dashboard")}>
              <LayoutDashboard size={15} aria-hidden="true" /> Retailer
              dashboard
            </MenuItem>
          </MenuContent>
        </Menu>
        <Button
          size="icon"
          variant="primary"
          onClick={() => setDialog("assistant")}
          aria-label="Ask the assistant"
          className="ml-1"
        >
          <MessageSquareText size={18} />
        </Button>
      </header>
    );
  }

  return (
    <header className="relative z-30 flex min-h-14 items-center gap-4 border-b border-ink-600/80 bg-ink-900/90 px-4">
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
      <div className="mx-auto min-w-[220px] max-w-[460px] flex-1">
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
        {actions.map(({ id, label, short, Icon, run }) => (
          <Tooltip key={id} label={label}>
            <Button
              size="sm"
              variant="ghost"
              disabled={!ready}
              onClick={run}
              aria-label={label}
              className="px-2.5"
            >
              <Icon size={15} aria-hidden="true" />
              <span className="hidden 2xl:inline">{short}</span>
            </Button>
          </Tooltip>
        ))}
        <Button
          size="sm"
          variant="primary"
          onClick={() => setDialog("assistant")}
          className="ml-2"
        >
          <MessageSquareText size={15} aria-hidden="true" />
          Ask
        </Button>
      </div>
    </header>
  );
}
