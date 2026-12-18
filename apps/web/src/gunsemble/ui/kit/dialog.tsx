"use client";

import * as RadixDialog from "@radix-ui/react-dialog";
import { ChevronLeft, X } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "./cn";

/**
 * Modal dialog. On phones it rises from the bottom as a sheet; on wider
 * screens it is centred. Pass `side="right"` for a full-height side panel.
 */
export function Dialog({
  open,
  onOpenChange,
  title,
  description,
  children,
  side = "center",
  className,
}: {
  open: boolean;
  onOpenChange(open: boolean): void;
  title: string;
  description?: string;
  children: ReactNode;
  side?: "center" | "right";
  className?: string;
}) {
  return (
    <RadixDialog.Root open={open} onOpenChange={onOpenChange}>
      <RadixDialog.Portal>
        <RadixDialog.Overlay className="gs-root fixed inset-0 z-50 bg-ink-950/80 [@media(hover:hover)_and_(pointer:fine)]:bg-ink-950/70 [@media(hover:hover)_and_(pointer:fine)]:backdrop-blur-sm" />
        <RadixDialog.Content
          className={cn(
            "gs-root gs-glass fixed z-50 flex flex-col bg-ink-850/95 shadow-panel outline-none",
            side === "center"
              ? "inset-x-0 bottom-0 max-h-[88dvh] rounded-b-none sm:inset-auto sm:left-1/2 sm:top-1/2 sm:w-[min(92vw,720px)] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-[var(--radius-panel)]"
              : "inset-y-0 right-0 w-[min(100vw,440px)] rounded-none sm:rounded-l-[var(--radius-panel)]",
            className
          )}
        >
          <header className="flex items-start gap-3 border-b border-ink-600 px-5 py-4">
            {/* every view has a way back: this returns to what was behind the dialog */}
            <RadixDialog.Close className="-ml-2 inline-flex h-9 shrink-0 items-center gap-1 rounded-md pl-1 pr-2.5 text-sm text-fog-300 hover:bg-ink-700 hover:text-fog-100">
              <ChevronLeft size={18} aria-hidden="true" />
              Back
            </RadixDialog.Close>
            <div className="min-w-0 flex-1">
              <RadixDialog.Title className="font-display text-xl font-semibold tracking-wide">
                {title}
              </RadixDialog.Title>
              {description ? (
                <RadixDialog.Description className="mt-1 text-sm text-fog-400">
                  {description}
                </RadixDialog.Description>
              ) : null}
            </div>
            <RadixDialog.Close
              className="grid h-9 w-9 shrink-0 place-items-center rounded-md text-fog-400 hover:bg-ink-700 hover:text-fog-100"
              aria-label="Close"
            >
              <X size={18} />
            </RadixDialog.Close>
          </header>
          <div className="gs-scroll min-h-0 flex-1 px-5 py-4">{children}</div>
        </RadixDialog.Content>
      </RadixDialog.Portal>
    </RadixDialog.Root>
  );
}
