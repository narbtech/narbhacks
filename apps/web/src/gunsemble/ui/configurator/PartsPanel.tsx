"use client";

import { Eye, EyeOff } from "lucide-react";
import { selectShown, useStore } from "../../state/store";
import { Button } from "../kit/button";
import { cn } from "../kit/cn";
import { ExplodeSlider } from "./ExplodeSlider";

/** Every part of the model by group: the "break it down" view. */
export function PartsPanel() {
  const def = useStore((s) => s.def);
  const parts = useStore((s) => selectShown(s).assembly.parts);
  const selected = useStore((s) => s.selected);
  const hidden = useStore((s) => s.hidden);
  const st = useStore.getState();
  if (!def) return null;
  const groups = [
    ...def.groups,
    ...new Set(
      parts.map((p) => p.group).filter((g) => !def.groups.includes(g))
    ),
  ];
  const anyHidden = Object.keys(hidden).length > 0;

  return (
    <div className="space-y-4 p-4">
      <div className="rounded-md border border-ink-600 p-3">
        <ExplodeSlider />
        <div className="mt-2 flex items-center justify-between gap-2">
          <p className="text-xs text-fog-500">
            <span className="gs-num text-fog-300">{parts.length}</span> parts
          </p>
          <Button
            size="sm"
            variant="ghost"
            disabled={!anyHidden}
            onClick={() => st.showAll()}
          >
            Show all parts
          </Button>
        </div>
      </div>
      {groups.map((group) => {
        const inGroup = parts.filter((p) => p.group === group);
        if (!inGroup.length) return null;
        return (
          <section key={group}>
            <h3 className="gs-eyebrow mb-1.5">{group}</h3>
            <ul className="space-y-1">
              {inGroup.map((p) => {
                const on = selected === p.key;
                const off = !!hidden[p.key];
                return (
                  <li
                    key={p.key}
                    className={cn(
                      "flex items-start gap-1 rounded-md border border-transparent transition-colors",
                      on
                        ? "border-accent/50 bg-accent/10"
                        : "hover:bg-ink-700/50"
                    )}
                  >
                    <button
                      type="button"
                      aria-pressed={on}
                      onClick={() => st.select(on ? null : p.key)}
                      onMouseEnter={() => st.hover(p.key)}
                      onMouseLeave={() => st.hover(null)}
                      className={cn(
                        "min-h-11 min-w-0 flex-1 px-3 py-2 text-left",
                        off && "opacity-50"
                      )}
                    >
                      <span className="block text-sm font-medium text-fog-50">
                        {p.name}
                      </span>
                      <span className="block text-xs leading-relaxed text-fog-400">
                        {p.blurb}
                      </span>
                    </button>
                    <Button
                      size="icon"
                      variant="ghost"
                      aria-label={off ? `Show ${p.name}` : `Hide ${p.name}`}
                      aria-pressed={off}
                      onClick={() => st.toggleHidden(p.key)}
                    >
                      {off ? <EyeOff size={16} /> : <Eye size={16} />}
                    </Button>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
