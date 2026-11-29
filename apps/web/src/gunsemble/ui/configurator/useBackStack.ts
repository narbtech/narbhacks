"use client";

import { useEffect } from "react";
import { typingIn } from "./SearchBox";
import { usePageUi, viewDepth } from "./uiState";

/** Some Radix layer (dialog, menu, tooltip) is open and handles Escape itself. */
const radixLayerOpen = () =>
  !!document.querySelector(
    '[role="dialog"][data-state="open"], [role="menu"][data-state="open"]'
  );

/** How many of this hook's entries are behind the current history entry. */
const position = () =>
  ((window.history.state as { gsView?: number } | null)?.gsView ?? 0) | 0;

/**
 * Mirrors the configurator's open views into browser history, so the
 * browser's Back button and the phone's back gesture close the top view
 * instead of leaving the page; Escape does the same on a keyboard.
 *
 * Each open view pushes one entry at the same address, numbered in its
 * state. Closing a view from the interface takes its entries back off. The
 * position is always read from the current entry rather than counted: a
 * traversal lands some time after it is asked for, and a view opened in
 * between would otherwise leave the count one out, so that closing it
 * walked off the page.
 *
 * Where history cannot be written (some embedded or sandboxed hosts) this
 * switches itself off and the on-screen Back controls carry on working on
 * their own.
 */
export function useBackStack() {
  useEffect(() => {
    /** A traversal this hook asked for has not landed yet. */
    let travelling = false;
    let inPop = false;
    let enabled = typeof window !== "undefined" && !!window.history?.pushState;

    const sync = () => {
      if (!enabled || inPop) return;
      const d = viewDepth(usePageUi.getState());
      try {
        const at = position();
        if (d > at) {
          for (let i = at; i < d; i++)
            window.history.pushState(
              { gsView: i + 1 },
              "",
              window.location.href
            );
        } else if (d < at && !travelling) {
          // one traversal at a time; whatever changes meanwhile is settled when it lands
          travelling = true;
          window.history.go(d - at);
        }
      } catch {
        enabled = false;
      }
    };

    // A reload keeps the current entry's number although every view is
    // closed again. The entries behind it belong to the page as it was
    // before the reload, so walking back to them would load the page a
    // second time at the customer's next click. The entry is renumbered
    // where it stands instead.
    try {
      const open = viewDepth(usePageUi.getState());
      if (enabled && position() > open)
        window.history.replaceState({ gsView: open }, "", window.location.href);
    } catch {
      enabled = false;
    }

    const unsub = usePageUi.subscribe(sync);

    const onPop = () => {
      if (!enabled) return;
      if (travelling) {
        // our own traversal landed: bring history in line with what is open now
        travelling = false;
        sync();
        return;
      }
      // the customer's Back: close views until no more are open than history holds
      let at = 0;
      try {
        at = position();
      } catch {
        enabled = false;
        return;
      }
      inPop = true;
      for (let guard = 0; guard < 12; guard++) {
        if (viewDepth(usePageUi.getState()) <= at) break;
        if (!usePageUi.getState().back()) break;
      }
      inPop = false;
      sync();
    };

    const onKey = (e: KeyboardEvent) => {
      if (
        e.key !== "Escape" ||
        e.defaultPrevented ||
        typingIn(e.target) ||
        radixLayerOpen()
      )
        return;
      if (usePageUi.getState().back()) e.preventDefault();
    };

    window.addEventListener("popstate", onPop);
    window.addEventListener("keydown", onKey);
    return () => {
      unsub();
      window.removeEventListener("popstate", onPop);
      window.removeEventListener("keydown", onKey);
    };
  }, []);
}
