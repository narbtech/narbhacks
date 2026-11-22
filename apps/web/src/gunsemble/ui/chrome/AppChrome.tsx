"use client";

import { useEffect } from "react";
import { useProfile } from "../../state/profile";
import { ChatDock } from "../chat/ChatDock";
import { SplashIntro } from "../intro/SplashIntro";
import { ProfileHost } from "../profile/ProfileHost";
import { resetTutorial } from "../tutorial/control";
import { TutorialHost } from "../tutorial/TutorialHost";

/**
 * Everything that sits above the pages on every screen: the startup
 * animation, the first-visit tutorial, the "what are you looking for?" chat
 * tab and the profile dialogs. Mounted once, inside the navigation provider,
 * by both the Next.js layout and the serverless build.
 *
 * Each layer owns its own visibility and stacking:
 *   splash 1000 > tutorial 900 > profile dialogs 800 > chat 700 > page.
 */
export function AppChrome() {
  // a profile can ask to see the tutorial again: honour it once, before the
  // tutorial decides whether this is a first visit
  useEffect(() => {
    if (useProfile.getState().consumeTutorialReplay()) resetTutorial();
  }, []);
  return (
    <>
      <ProfileHost />
      <ChatDock />
      <TutorialHost />
      <SplashIntro />
    </>
  );
}
