"use client";

import { FINISHES } from "../../materials";
import { useStore } from "../../state/store";
import { cn } from "../kit/cn";

/** Colour swatches for each of the platform's finish zones. */
export function FinishSwatches() {
  const def = useStore((s) => s.def);
  const finishes = useStore((s) => s.build?.finishes);
  const setFinish = useStore((s) => s.setFinish);
  if (!def || !finishes) return null;
  return (
    <div className="space-y-3">
      {def.finishZones.map((zone) => {
        const current = FINISHES[finishes[zone.id] ?? zone.defaultId];
        return (
          <div key={zone.id}>
            <p className="flex items-baseline justify-between gap-2 text-sm">
              <span className="text-fog-300">{zone.label}</span>
              <span className="text-xs text-fog-400">{current?.label}</span>
            </p>
            <fieldset
              className="mt-1.5 flex min-w-0 flex-wrap gap-1"
              aria-label={`${zone.label} finish`}
            >
              {zone.options.map((id) => {
                const f = FINISHES[id];
                if (!f) return null;
                const on = finishes[zone.id] === id;
                return (
                  <button
                    key={id}
                    type="button"
                    title={f.label}
                    aria-label={f.label}
                    aria-pressed={on}
                    onClick={() => setFinish(zone.id, id)}
                    className="grid h-10 w-10 place-items-center rounded-full"
                  >
                    <span
                      className={cn(
                        "h-7 w-7 rounded-full border-2 shadow-[inset_0_1px_2px_rgb(255_255_255/0.25)] transition-transform",
                        on
                          ? "scale-110 border-accent"
                          : "border-ink-500 hover:border-fog-400"
                      )}
                      style={{ background: f.color }}
                    />
                  </button>
                );
              })}
            </fieldset>
          </div>
        );
      })}
    </div>
  );
}
