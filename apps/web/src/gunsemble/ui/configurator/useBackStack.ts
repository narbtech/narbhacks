"use client";

import { useEffect } from "react";
import { typingIn } from "./SearchBox";
import { usePageUi, viewDepth } from "./uiState";

/** Some Radix layer (dialog, menu, tooltip) is open and handles Escape itself. */
const radixLayerOpen = () =>
  !!document.querySelector(
    '[role="dialog"][data-state="open"], [role="menu"][data-state="open"]'
  );

/**
 * Mirrors the configurator's open views into browser history, so the
 * browser's Back button and the phone's back gesture close the top view
 * instead of leaving the page; Escape does the same on a keyboard.
 *
 * Each open view pushes one entry at the same address. Closing a view from
 * the interface takes its entries back off. Where history cannot be written
 * (some embedded or sandboxed hosts) this switches itself off and the
 * on-screen Back controls carry on working on their own.
 */
export function useBackStack() {
  useEffect(() => {
    let pushed = 0;
    let ignore = 0;
    let inPop = false;
    let enabled = typeof window !== "undefined" && !!window.history?.pushState;

    const unsub = usePageUi.subscribe((s) => {
      if (!enabled || inPop) return;
      const d = viewDepth(s);
      try {
        if (d > pushed) {
          for (let i = pushed; i < d; i++)
            window.history.pushState(
              { gsView: i + 1 },
              "",
              window.location.href
            );
          pushed = d;
        } else if (d < pushed) {
          ignore += 1;
          window.history.go(d - pushed);
          pushed = d;
        }
      } catch {
        enabled = false;
      }
    });

    const onPop = () => {
      if (!enabled) return;
      if (ignore > 0) {
        ignore -= 1;
        return;
      }
      if (pushed === 0) return; // a page-level Back: let the browser leave
      pushed -= 1;
      inPop = true;
      usePageUi.getState().back();
      inPop = false;
      // a back that closed more than one level (or none) re-syncs on the next change
      const d = viewDepth(usePageUi.getState());
      if (d > pushed) {
        try {
          for (let i = pushed; i < d; i++)
            window.history.pushState(
              { gsView: i + 1 },
              "",
              window.location.href
            );
          pushed = d;
        } catch {
          enabled = false;
        }
      } else pushed = d;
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
