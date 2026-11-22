"use client";

import { Download } from "lucide-react";
import { getFirearm } from "../../catalog";
import { useStore } from "../../state/store";
import { Button } from "../kit/button";
import { Dialog } from "../kit/dialog";
import { usePageUi } from "./uiState";

/** Shows a captured view with a download link; the image itself can also be saved by hand. */
export function ScreenshotDialog() {
  const open = usePageUi((s) => s.dialog === "screenshot");
  const shot = usePageUi((s) => s.shot);
  const firearmId = useStore((s) => s.build?.firearmId);
  const firearm = getFirearm(firearmId);
  const name = `gunsemble-${firearm?.id ?? "build"}.jpg`;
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
            <Button asChild variant="primary">
              <a href={shot} download={name}>
                <Download size={16} aria-hidden="true" /> Download image
              </a>
            </Button>
            <p className="text-xs text-fog-400">
              If the download does not start, press and hold (or right-click)
              the image and save it.
            </p>
          </div>
        </div>
      ) : null}
    </Dialog>
  );
}
