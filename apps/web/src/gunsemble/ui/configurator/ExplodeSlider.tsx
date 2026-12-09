"use client";

import { useId } from "react";
import { useStore } from "../../state/store";
import { cn } from "../kit/cn";
import { ExplodePlayButton, stopExplodePlay } from "./ExplodePlay";

/** 0 to 100 % exploded view, with a button that plays it. */
export function ExplodeSlider({
  compact,
  className,
}: {
  compact?: boolean;
  className?: string;
}) {
  const explode = useStore((s) => s.explode);
  const setExplode = useStore((s) => s.setExplode);
  const id = useId();
  const pct = Math.round(explode * 100);
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <label
        htmlFor={id}
        className={cn(
          "gs-eyebrow shrink-0",
          compact && "text-[10px] lg:sr-only 2xl:not-sr-only"
        )}
      >
        Explode
      </label>
      <ExplodePlayButton small={compact} />
      <input
        id={id}
        type="range"
        min={0}
        max={100}
        step={1}
        value={pct}
        onChange={(e) => {
          stopExplodePlay();
          setExplode(Number(e.target.value) / 100);
        }}
        className={cn(
          "h-10 min-w-0 flex-1 cursor-pointer accent-[var(--color-accent)]",
          compact ? "w-20 flex-none 2xl:w-24" : "w-full"
        )}
        aria-valuetext={`${pct} percent`}
      />
      <span className="gs-num w-9 shrink-0 text-right text-xs text-fog-300">
        {pct}%
      </span>
    </div>
  );
}
