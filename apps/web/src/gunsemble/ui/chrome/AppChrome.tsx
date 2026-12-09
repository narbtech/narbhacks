"use client";

import { lazy, Suspense, useEffect, useState } from "react";
import { useExtras } from "../../state/extras";
import { useProfile } from "../../state/profile";
import { SplashIntro } from "../intro/SplashIntro";
import { resetTutorial } from "../tutorial/control";

// The chat, the tutorial and the profile dialogs pull in the catalog search,
// the guided finder and the dialog forms. None of them is needed to paint the
// first screen, so they load in their own chunks once the page is idle.
const ProfileHost = lazy(() =>
  import("../profile/ProfileHost").then((m) => ({ default: m.ProfileHost }))
);
const ChatDock = lazy(() =>
  import("../chat/ChatDock").then((m) => ({ default: m.ChatDock }))
);
const TutorialHost = lazy(() =>
  import("../tutorial/TutorialHost").then((m) => ({ default: m.TutorialHost }))
);
// the optics guide, the all-states table and the co-witness view: loaded the
// first time one of them opens
const ExtrasRoot = lazy(() => import("../extras/ExtrasRoot"));

/** True once the browser has nothing more urgent to do (or after a short wait). */
function useIdle(timeoutMs: number): boolean {
  const [idle, setIdle] = useState(false);
  useEffect(() => {
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(() => setIdle(true), {
        timeout: timeoutMs,
      });
      return () => w.cancelIdleCallback?.(id);
    }
    const t = window.setTimeout(() => setIdle(true), 200);
    return () => window.clearTimeout(t);
  }, [timeoutMs]);
  return idle;
}

/**
 * Everything that sits above the pages on every screen: the startup
 * animation, the first-visit tutorial, the "what are you looking for?" chat
 * tab and the profile dialogs. Mounted once, inside the navigation provider,
 * by both the Next.js layout and the serverless build.
 *
 * Each layer owns its own visibility and stacking:
 *   splash 1000 > tutorial 900 > profile dialogs 800 > chat 700 > extras
 *   panels 80 > page.
 */
export function AppChrome() {
  // a profile can ask to see the tutorial again: honour it once, before the
  // tutorial decides whether this is a first visit
  useEffect(() => {
    if (useProfile.getState().consumeTutorialReplay()) resetTutorial();
  }, []);
  const idle = useIdle(1200);
  const extrasOpen = useExtras((s) => s.panel !== null);
  return (
    <>
      {extrasOpen ? (
        <Suspense fallback={null}>
          <ExtrasRoot />
        </Suspense>
      ) : null}
      {idle ? (
        <Suspense fallback={null}>
          <ProfileHost />
          <ChatDock />
          <TutorialHost />
        </Suspense>
      ) : null}
      <SplashIntro />
    </>
  );
}
