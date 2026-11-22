"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import "@/gunsemble/styles/gunsemble.css";
import { useStore } from "@/gunsemble/state/store";
import { AssistantPanel } from "@/gunsemble/ui/configurator/AssistantPanel";
import { FindPanel } from "@/gunsemble/ui/configurator/FindPanel";
import { SavedBuildsDialog } from "@/gunsemble/ui/configurator/SavedBuildsDialog";
import { ShareDialog } from "@/gunsemble/ui/configurator/ShareDialog";
import { TooltipProvider } from "@/gunsemble/ui/kit/tooltip";

const Viewer = dynamic(() => import("@/gunsemble/scene/Viewer"), {
  ssr: false,
});

export default function PanelsClient() {
  const [saved, setSaved] = useState(false);
  const [share, setShare] = useState(false);
  const [which, setWhich] = useState<"product" | "firearm">("product");
  const build = useStore((s) => s.build);
  useEffect(() => {
    void useStore
      .getState()
      .boot({ firearmId: "bcm-recce-16-mcmr", platform: "ar15" });
  }, []);

  return (
    <TooltipProvider>
      <div className="gs-root min-h-dvh p-4">
        <div className="mx-auto grid max-w-[1400px] gap-4 lg:grid-cols-[1fr_420px]">
          <div className="flex flex-col gap-4">
            <div className="h-[360px] overflow-hidden rounded-lg border border-ink-600">
              <Viewer />
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className="h-10 rounded-md border border-ink-500 px-3"
                onClick={() => setSaved(true)}
              >
                Saved builds
              </button>
              <button
                type="button"
                className="h-10 rounded-md border border-ink-500 px-3"
                onClick={() => setShare(true)}
              >
                Share
              </button>
              <button
                type="button"
                className="h-10 rounded-md border border-ink-500 px-3"
                onClick={() => useStore.getState().setPick("optic", "op-acog")}
              >
                Change optic
              </button>
              <button
                type="button"
                className="h-10 rounded-md border border-ink-500 px-3"
                onClick={() =>
                  setWhich(which === "product" ? "firearm" : "product")
                }
              >
                Find target: {which}
              </button>
            </div>
            <div className="rounded-lg border border-ink-600 p-4">
              <AssistantPanel />
            </div>
          </div>
          <div className="rounded-lg border border-ink-600 p-4">
            {which === "product" ? (
              <FindPanel
                firearmId={build?.firearmId}
                target={{
                  kind: "product",
                  productId: "op-acog",
                  query: "Trijicon ACOG",
                  regulatory: [],
                  sells: "accessories",
                }}
              />
            ) : (
              <FindPanel
                firearmId={build?.firearmId}
                target={{
                  kind: "firearm",
                  firearmId: "bcm-recce-16-mcmr",
                  query: "BCM RECCE-16 MCMR",
                  regulatory: ["firearm.rifle", "firearm.semi-auto-rifle"],
                  sells: "firearms",
                }}
              />
            )}
          </div>
        </div>
        <SavedBuildsDialog open={saved} onOpenChange={setSaved} />
        <ShareDialog open={share} onOpenChange={setShare} />
      </div>
    </TooltipProvider>
  );
}
