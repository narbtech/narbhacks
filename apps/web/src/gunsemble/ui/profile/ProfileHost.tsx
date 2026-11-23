"use client";

import { useEffect } from "react";
import { useLibrary } from "../../state/library";
import { selectActive, useProfile } from "../../state/profile";
import { useSession } from "../../state/session";
import { useStore } from "../../state/store";
import { usePageUi } from "../configurator/uiState";
import { Button } from "../kit/button";
import { ProfileDialogs } from "./ProfileDialogs";
import { ProfileFormDialogs } from "./ProfileFormDialog";
import { useProfileUi } from "./profileUi";

/** The greeting is shown once per page load, not on every mount. */
let greeted = false;

function Toast() {
  const toast = useProfileUi((s) => s.toast);
  const dismiss = useProfileUi((s) => s.dismissToast);
  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(dismiss, 4500);
    return () => window.clearTimeout(t);
  }, [toast, dismiss]);
  if (!toast) return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 top-3 z-[800] flex justify-center px-4">
      <output
        key={toast.id}
        className="gs-root gs-glass pointer-events-auto max-w-md bg-ink-850/95 px-4 py-2.5 text-sm text-fog-100 shadow-panel"
      >
        {toast.text}
      </output>
    </div>
  );
}

/** One quiet question after a guest saves a first build. */
function Offer() {
  const open = useProfileUi((s) => s.offer);
  // a dialog that is open keeps everything behind it from being pressed, so the
  // question waits until the dialog (usually Saved builds) is closed
  const dialogOpen = usePageUi((s) => s.dialog !== null);
  if (!open || dialogOpen) return null;
  const notNow = () => {
    useProfile.getState().dismissOffer();
    useProfileUi.getState().setOffer(false);
  };
  return (
    <section
      aria-label="Keep your builds under a name"
      className="gs-root gs-glass fixed bottom-[calc(env(safe-area-inset-bottom)+4.5rem)] left-3 right-3 z-[800] bg-ink-850/95 p-4 shadow-panel sm:bottom-5 sm:left-5 sm:right-auto sm:w-80"
    >
      <p className="font-display text-base font-semibold">
        Keep your builds under a name on this device?
      </p>
      <p className="mt-1 text-sm text-fog-400">
        A profile keeps your builds and favourites together here. It is not an
        account, and you do not need one to keep building.
      </p>
      <div className="mt-3 flex gap-2">
        <Button
          variant="primary"
          onClick={() => useProfileUi.getState().open("create")}
        >
          Create profile
        </Button>
        <Button variant="ghost" onClick={notNow}>
          Not now
        </Button>
      </div>
    </section>
  );
}

/**
 * Mounted once for the whole app. Hosts the profile dialogs and keeps the rest
 * of the app in step with the active profile: preferred view, ship-to state,
 * recently opened firearms, a quiet greeting and the one-time offer.
 */
export function ProfileHost() {
  const hydrated = useProfile((s) => s.hydrated);
  const active = useProfile(selectActive);
  const activeId = active?.id ?? null;
  const homeState = active?.homeState ?? null;
  const view = active?.prefs.view ?? null;

  useEffect(() => {
    useProfile.getState().hydrate();
  }, []);

  // greet a returning profile once
  useEffect(() => {
    if (!hydrated || greeted) return;
    greeted = true;
    const a = selectActive(useProfile.getState());
    if (a) useProfileUi.getState().say(`Welcome back, ${a.name}.`);
  }, [hydrated]);

  // the profile's home state fills the ship-to check
  useEffect(() => {
    if (activeId && homeState) useSession.getState().setShipToState(homeState);
  }, [activeId, homeState]);

  // the profile's preferred view, both ways
  useEffect(() => {
    if (view && usePageUi.getState().layout !== view)
      usePageUi.getState().setLayout(view);
  }, [view]);
  useEffect(() => {
    return usePageUi.subscribe((s, prev) => {
      if (s.layout === prev.layout) return;
      const a = selectActive(useProfile.getState());
      if (a && a.prefs.view !== s.layout)
        useProfile.getState().update(a.id, { prefs: { view: s.layout } });
    });
  }, []);

  // recently opened firearms
  useEffect(() => {
    if (!hydrated) return;
    const note = (id: string | null | undefined) => {
      if (id) useProfile.getState().noteRecent(id);
    };
    note(useStore.getState().build?.firearmId);
    return useStore.subscribe((s, prev) => {
      if (s.build?.firearmId !== prev.build?.firearmId)
        note(s.build?.firearmId);
    });
  }, [hydrated]);

  // offer a profile once, after a guest's first saved build
  useEffect(() => {
    if (!hydrated) return;
    let before = useLibrary.getState().builds.length;
    return useLibrary.subscribe((s) => {
      const grew = s.builds.length > before;
      before = s.builds.length;
      const p = useProfile.getState();
      if (
        grew &&
        p.activeId === null &&
        p.profiles.length === 0 &&
        !p.offerDismissed
      )
        useProfileUi.getState().setOffer(true);
    });
  }, [hydrated]);

  return (
    <>
      <Toast />
      <Offer />
      <ProfileFormDialogs />
      <ProfileDialogs />
    </>
  );
}
