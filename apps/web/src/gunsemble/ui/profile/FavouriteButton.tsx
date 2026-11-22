"use client";

import { Star } from "lucide-react";
import { useEffect, useState } from "react";
import { getFirearm } from "../../catalog";
import { selectMemory, useProfile } from "../../state/profile";
import { cn } from "../kit/cn";
import { Tooltip, TooltipProvider } from "../kit/tooltip";

/**
 * A star that adds a firearm (or a maker) to the person's favourites.
 *
 * Give it `firearmId` or `maker`. It works for a guest too: favourites are kept
 * on this device with the guest's set and move into a profile when one is made.
 */
export function FavouriteButton({
  firearmId,
  maker,
  className,
  size = 18,
}: {
  firearmId?: string;
  maker?: string;
  className?: string;
  size?: number;
}) {
  const memory = useProfile(selectMemory);
  // stored favourites are read in the browser; show an empty star until mounted
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const target = firearmId ?? maker;
  if (!target) return null;
  const on =
    mounted &&
    (firearmId
      ? memory.favouriteFirearms.includes(firearmId)
      : memory.favouriteMakers.includes(target));
  const f = firearmId ? getFirearm(firearmId) : undefined;
  const name = f ? `${f.brand} ${f.model}` : target;
  const label = on
    ? `Remove ${name} from favourites`
    : `Add ${name} to favourites`;
  return (
    <TooltipProvider>
      <Tooltip label={on ? "Remove from favourites" : "Add to favourites"}>
        <button
          type="button"
          aria-label={label}
          aria-pressed={on}
          onClick={(e) => {
            e.stopPropagation();
            const s = useProfile.getState();
            if (firearmId) s.toggleFavouriteFirearm(firearmId);
            else s.toggleFavouriteMaker(target);
          }}
          className={cn(
            "grid h-10 w-10 shrink-0 place-items-center rounded-md text-fog-400 hover:bg-ink-700 hover:text-fog-100 aria-pressed:text-accent",
            className
          )}
        >
          <Star size={size} fill={on ? "currentColor" : "none"} />
        </button>
      </Tooltip>
    </TooltipProvider>
  );
}
