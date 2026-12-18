"use client";

import { Info, X } from "lucide-react";
import { useEffect } from "react";
import { useStore } from "../../state/store";

const LIFETIME = 6500;

/** Short notices from the store, such as a part swapped automatically to keep the build valid. */
export function Toasts() {
  const toasts = useStore((s) => s.toasts);
  const dismiss = useStore((s) => s.dismissToast);

  useEffect(() => {
    if (!toasts.length) return;
    const timers = toasts.map((t) =>
      window.setTimeout(() => dismiss(t.id), LIFETIME)
    );
    return () => {
      for (const id of timers) window.clearTimeout(id);
    };
  }, [toasts, dismiss]);

  return (
    <div
      className="pointer-events-none fixed inset-x-3 bottom-3 z-40 flex flex-col items-center gap-2 lg:inset-x-auto lg:right-4 lg:bottom-4 lg:items-end"
      aria-live="polite"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className="gs-glass pointer-events-auto flex w-full max-w-sm items-start gap-2.5 bg-ink-800/95 py-2 pl-3 pr-1 shadow-panel"
        >
          <Info
            size={16}
            className="mt-1 shrink-0 text-accent"
            aria-hidden="true"
          />
          <p className="flex-1 py-0.5 text-sm leading-relaxed text-fog-100">
            {t.text}
          </p>
          <button
            type="button"
            onClick={() => dismiss(t.id)}
            aria-label="Dismiss"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-md text-fog-400 hover:bg-ink-700 hover:text-fog-100"
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}
