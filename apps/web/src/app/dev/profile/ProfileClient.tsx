"use client";

import { useEffect, useState } from "react";
import "@/gunsemble/styles/gunsemble.css";
import { useLibrary } from "@/gunsemble/state/library";
import { useStore } from "@/gunsemble/state/store";
import { FavouriteButton } from "@/gunsemble/ui/profile/FavouriteButton";
import { ProfileButton } from "@/gunsemble/ui/profile/ProfileButton";
import { ProfileHost } from "@/gunsemble/ui/profile/ProfileHost";

export default function ProfileClient({ variant }: { variant: string }) {
  const stored = useLibrary((s) => s.builds);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const builds = mounted ? stored : [];
  useEffect(() => {
    void useStore
      .getState()
      .boot({ firearmId: "bcm-recce-16-mcmr", platform: "ar15" });
  }, []);
  return (
    <div className="gs-root min-h-dvh p-4">
      {variant.includes('nohost') ? null : <ProfileHost />}
      <header className="flex items-center justify-between gap-3 border-b border-ink-600 pb-3">
        <span className="font-display text-lg">Profile scratch page</span>
        <div className="flex items-center gap-2">
          {variant.includes('nobtn') ? null : <ProfileButton />}
          <span className="sm:hidden">
            <ProfileButton compact />
          </span>
        </div>
      </header>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          data-testid="save"
          className="h-10 rounded-md border border-ink-500 px-3"
          onClick={() =>
            useLibrary
              .getState()
              .save(`Build ${useLibrary.getState().builds.length + 1}`)
          }
        >
          Save current build
        </button>
        {variant.includes('nofav') ? null : <FavouriteButton firearmId="bcm-recce-16-mcmr" />}
        <FavouriteButton maker="BCM" />
        <span className="text-sm text-fog-400">
          {builds.length} saved: {builds.map((b) => b.name).join(", ")}
        </span>
      </div>
    </div>
  );
}
