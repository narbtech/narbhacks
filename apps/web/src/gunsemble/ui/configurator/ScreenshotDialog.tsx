"use client";

import { Download } from "lucide-react";
import { useEffect, useState } from "react";
import { getFirearm } from "../../catalog";
import { useStore } from "../../state/store";
import { Button } from "../kit/button";
import { Dialog } from "../kit/dialog";
import { dataUrlToBlob, type SaveOutcome, saveFile } from "../saveFile";
import { usePageUi } from "./uiState";

const OUTCOME: Record<SaveOutcome, string> = {
  saved: "Saved.",
  declined: "Not saved.",
  busy: "A save is already waiting for your answer. Try again in a moment.",
  unavailable:
    "Saving is not available in this view. Press and hold (or right-click) the image and save it.",
};

/** Shows a captured view with a save button; the image itself can also be saved by hand. */
export function ScreenshotDialog() {
  const open = usePageUi((s) => s.dialog === "screenshot");
  const shot = usePageUi((s) => s.shot);
  const firearmId = useStore((s) => s.build?.firearmId);
  const firearm = getFirearm(firearmId);
  const name = `gunsemble-${firearm?.id ?? "build"}.jpg`;
  const [outcome, setOutcome] = useState<SaveOutcome | null>(null);
  // a new capture starts with a clean message
  // biome-ignore lint/correctness/useExhaustiveDependencies: resets when the image changes
  useEffect(() => setOutcome(null), [shot]);
  return (
    <Dialog
      open={open && !!shot}
      onOpenChange={(o) => usePageUi.setState(o ? {} : { dialog: null })}
      title="Screenshot"
      description="The current view of your build."
    >
      {shot ? (
        <div className="space-y-3">
          {/* biome-ignore lint/performance/noImgElement: a data URL from the viewer, no optimisation possible */}
          <img
            src={shot}
            alt={`Screenshot of ${firearm ? `${firearm.brand} ${firearm.model}` : "the build"} in the 3D viewer`}
            className="max-h-[56dvh] w-full rounded-md border border-ink-600 object-contain"
          />
          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="primary"
              onClick={async () =>
                setOutcome(await saveFile(name, dataUrlToBlob(shot)))
              }
            >
              <Download size={16} aria-hidden="true" /> Save image
            </Button>
            <p className="text-xs text-fog-400" aria-live="polite">
              {outcome
                ? OUTCOME[outcome]
                : "You can also press and hold (or right-click) the image to save it."}
            </p>
          </div>
        </div>
      ) : null}
    </Dialog>
  );
}
