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
import { typeLabel } from "./shared";
import { usePageUi } from "./uiState";

/** Brand, what is on screen, and the build-level actions. */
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

  return (
    <header className="flex min-h-14 items-center gap-3 border-b border-ink-600/80 bg-ink-900/90 px-3 lg:gap-5 lg:px-4">
      <AppLink to="home" aria-label="Home" className="shrink-0 rounded-md">
        <Wordmark />
      </AppLink>
      <div className="hidden h-7 w-px bg-ink-600 lg:block" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        {build ? (
          <>
            <p className="gs-eyebrow truncate text-[10px] lg:text-[11px]">
              {firearm ? type : "Generic platform preview"}
            </p>
            <p className="truncate font-display text-sm font-medium text-fog-50 lg:text-base">
              {firearm ? `${firearm.brand} ${firearm.model}` : def?.name}
            </p>
          </>
        ) : null}
      </div>
      {compact ? null : (
        <nav className="flex items-center gap-1 text-sm" aria-label="Pages">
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
            <LayoutDashboard size={14} aria-hidden="true" /> Retailer dashboard
          </AppLink>
        </nav>
      )}
      <div className="flex shrink-0 items-center gap-1">
        {actions.map(({ id, label, short, Icon, run }) =>
          compact ? (
            id === "share" || id === "save" ? (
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
            ) : null
          ) : (
            <Button
              key={id}
              size="sm"
              variant="ghost"
              disabled={!ready}
              onClick={run}
              title={label}
            >
              <Icon size={15} aria-hidden="true" /> {short}
            </Button>
          )
        )}
        {compact ? (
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
        ) : null}
        <Button
          size={compact ? "icon" : "sm"}
          variant="primary"
          onClick={() => setDialog("assistant")}
          aria-label="Ask the assistant"
          className={compact ? "ml-1" : "ml-2"}
        >
          <MessageSquareText size={compact ? 18 : 15} aria-hidden="true" />
          {compact ? null : "Ask"}
        </Button>
      </div>
    </header>
  );
}
