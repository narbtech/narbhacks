"use client";

import {
  Boxes,
  ChevronDown,
  Crosshair,
  Download,
  GraduationCap,
  LogOut,
  Pencil,
  Sparkles,
  Star,
  UserPlus,
  Users,
} from "lucide-react";
import { useEffect, useState } from "react";
import { countBuilds, useLibrary } from "../../state/library";
import { selectActive, useProfile } from "../../state/profile";
import { usePageUi } from "../configurator/uiState";
import { replayIntro } from "../intro/SplashIntro";
import { cn } from "../kit/cn";
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
} from "../kit/menu";
import { Tooltip, TooltipProvider } from "../kit/tooltip";
import { useNav } from "../nav";
import { tour } from "../tour";
import { startTutorial } from "../tutorial/control";
import { Avatar } from "./Avatar";
import { useBuildFilter } from "./BuildStatus";
import { useProfileUi } from "./profileUi";

const longDate = (iso: string) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? ""
    : d.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
};

/**
 * The profile control for page headers. `compact` is the phone form: the
 * avatar alone. Opens a menu; the dialogs it opens are hosted by `ProfileHost`.
 */
export function ProfileButton({ compact }: { compact?: boolean }) {
  const stored = useProfile(selectActive);
  const profileCount = useProfile((s) => s.profiles.length);
  const storageOk = useProfile((s) => s.storageOk);
  const open = useProfileUi((s) => s.open);
  const nav = useNav();
  // stored profiles are read in the browser; show the guest look until mounted
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const active = mounted ? stored : null;

  const dreams = useLibrary((s) => countBuilds(s.builds).dream);
  const myBuilds = () => {
    if (nav.current === "configurator") usePageUi.getState().setDialog("saved");
    else open("builds");
  };

  const trigger = (
    <button
      type="button"
      {...tour("profile")}
      aria-label={
        active
          ? `Profile: ${active.name}. Open menu`
          : "Profile: guest. Open menu"
      }
      className={cn(
        "inline-flex h-11 min-w-11 items-center justify-center gap-2 rounded-md text-fog-100 hover:bg-ink-700 data-[state=open]:bg-ink-700",
        compact ? "w-10 justify-center" : "px-1.5 pr-2"
      )}
    >
      <Avatar profile={active} size={28} />
      {compact ? null : (
        <>
          <span className="max-w-28 truncate font-display text-sm font-medium tracking-wide">
            {active ? active.name : "Guest"}
          </span>
          <ChevronDown size={14} className="text-fog-500" />
        </>
      )}
    </button>
  );

  return (
    <TooltipProvider>
      <Menu modal={false}>
        {compact && mounted ? (
          <Tooltip label={active ? active.name : "Profile"}>
            <MenuTrigger asChild>{trigger}</MenuTrigger>
          </Tooltip>
        ) : (
          <MenuTrigger asChild>{trigger}</MenuTrigger>
        )}
        <MenuContent align="end" className="w-[min(18rem,calc(100vw-1rem))]">
          <div className="flex items-center gap-3 px-2.5 pb-2 pt-2">
            <Avatar profile={active} size={40} />
            <div className="min-w-0">
              <p className="truncate font-display text-base font-semibold">
                {active ? active.name : "Guest"}
              </p>
              <p className="text-xs leading-snug text-fog-400">
                {active
                  ? `Saved on this device${active.homeState ? ` · ${active.homeState}` : ""}`
                  : "No profile. Your builds are kept on this device."}
              </p>
              {active && longDate(active.createdAt) ? (
                <p className="text-xs text-fog-500">
                  Profile made {longDate(active.createdAt)}
                </p>
              ) : null}
            </div>
          </div>
          {storageOk ? null : (
            <p className="mx-2.5 mb-2 rounded border border-warn/50 px-2 py-1.5 text-xs text-warn">
              This browser is blocking storage. Nothing is kept after you close
              the page.
            </p>
          )}
          <MenuSeparator />
          <MenuItem
            onSelect={() => {
              useBuildFilter.getState().setFilter("all");
              myBuilds();
            }}
          >
            <Boxes size={16} className="text-fog-400" /> My builds
          </MenuItem>
          {dreams > 0 ? (
            <MenuItem
              onSelect={() => {
                useBuildFilter.getState().setFilter("dream");
                myBuilds();
              }}
            >
              <Sparkles size={16} className="text-accent" /> My dream builds
              <span className="gs-num ml-auto text-xs text-fog-400">
                {dreams}
              </span>
            </MenuItem>
          ) : null}
          <MenuItem onSelect={() => open("favourites")}>
            <Star size={16} className="text-fog-400" /> Favourites and recent
          </MenuItem>
          <MenuSeparator />
          {active ? (
            <MenuItem onSelect={() => open("edit")}>
              <Pencil size={16} className="text-fog-400" /> Edit profile
            </MenuItem>
          ) : (
            <MenuItem onSelect={() => open("create")}>
              <UserPlus size={16} className="text-accent" /> Create a profile
            </MenuItem>
          )}
          {profileCount > 0 ? (
            <MenuItem onSelect={() => open("switch")}>
              <Users size={16} className="text-fog-400" /> Switch profile
            </MenuItem>
          ) : null}
          <MenuItem onSelect={() => open("data")}>
            <Download size={16} className="text-fog-400" /> Export and import
          </MenuItem>
          <MenuSeparator />
          {nav.current === "dashboard" ? null : (
            // let the menu close and hand focus back before the tour takes over
            <MenuItem onSelect={() => window.setTimeout(startTutorial, 150)}>
              <GraduationCap size={16} className="text-fog-400" /> Show the
              tutorial
            </MenuItem>
          )}
          <MenuItem onSelect={() => window.setTimeout(replayIntro, 150)}>
            <Crosshair size={16} className="text-fog-400" /> Replay the intro
          </MenuItem>
          {active ? (
            <>
              <MenuSeparator />
              <MenuItem
                onSelect={() => {
                  useProfile.getState().signOut();
                  useProfileUi.getState().say("You are browsing as a guest.");
                }}
              >
                <LogOut size={16} className="text-fog-400" /> Sign out to guest
              </MenuItem>
            </>
          ) : null}
        </MenuContent>
      </Menu>
    </TooltipProvider>
  );
}
