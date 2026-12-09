"use client";

import { useEffect } from "react";
import { OWNER_SOURCES } from "../../catalog/research/owner-data";
import { useExtras } from "../../state/extras";
import { SourceList } from "../extras/common";
import { type SaveOutcome, saveFile } from "../saveFile";

/* Pieces shared by the owner tools' sections and panels (styles/extras.css, "Owner tools"). */

/** "Sources: ..." for the owner tools. */
export function OwnerSources({ keys }: { keys: (string | undefined)[] }) {
  return (
    <SourceList
      map={OWNER_SOURCES}
      keys={keys.filter((k): k is string => !!k)}
    />
  );
}

/**
 * Escape closes the panel. Caught before the configurator's own keys see it,
 * so it does not also leave the configurator.
 */
export function useEscapeToClose() {
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        e.preventDefault();
        useExtras.getState().close();
      }
    };
    window.addEventListener("keydown", f, true);
    return () => window.removeEventListener("keydown", f, true);
  }, []);
}

/** Save a file and say how it went, in the words for this kind of file. */
export function saveWithMessage(
  name: string,
  blob: Blob,
  saved: string,
  say: (msg: string) => void
) {
  const done = (r: SaveOutcome) =>
    say(
      r === "saved"
        ? saved
        : r === "declined"
          ? "Saving was cancelled."
          : r === "busy"
            ? "Too many saves at once; try again in a moment."
            : "This browser would not save the file."
    );
  try {
    saveFile(name, blob).then(done, () => done("unavailable"));
  } catch {
    done("unavailable");
  }
}
