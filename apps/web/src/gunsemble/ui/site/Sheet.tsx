"use client";

import * as RadixDialog from "@radix-ui/react-dialog";
import { ArrowLeft } from "lucide-react";
import { type ReactNode, useEffect, useState } from "react";
import { cn } from "../kit/cn";

const PHONE_QUERY = "(max-width: 767px)";

/** True on phone-width screens. The site renders on the client only, so the first value is already right. */
export function useIsPhone(): boolean {
  const [phone, setPhone] = useState(
    () =>
      typeof window !== "undefined" && window.matchMedia(PHONE_QUERY).matches
  );
  useEffect(() => {
    const mq = window.matchMedia(PHONE_QUERY);
    const on = () => setPhone(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return phone;
}

/**
 * A sub-view that takes over the screen on a phone (a centred panel on wider
 * screens), with Back at the top left. No blur: it is opaque, which is cheaper
 * to draw on a phone.
 */
export function Sheet({
  open,
  onOpenChange,
  title,
  backLabel = "Back",
  header,
  children,
  className,
}: {
  open: boolean;
  onOpenChange(open: boolean): void;
  title: string;
  backLabel?: string;
  /** Extra content under the title row, such as a search field. */
  header?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <RadixDialog.Root open={open} onOpenChange={onOpenChange}>
      <RadixDialog.Portal>
        <RadixDialog.Overlay className="gs-root fixed inset-0 z-50 bg-ink-950/80" />
        <RadixDialog.Content
          aria-describedby={undefined}
          className={cn(
            "gs-root fixed inset-0 z-50 flex flex-col bg-ink-950 outline-none md:inset-auto md:left-1/2 md:top-[8vh] md:max-h-[84vh] md:w-[min(92vw,760px)] md:-translate-x-1/2 md:rounded-panel md:border md:border-ink-600 md:bg-ink-900 md:shadow-panel",
            className
          )}
        >
          <div className="border-b border-ink-700 px-2 pb-2 pt-[max(8px,env(safe-area-inset-top))] md:px-3 md:pt-3">
            <div className="flex items-center gap-1">
              <RadixDialog.Close className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-md px-3 text-[15px] font-medium text-fog-100 hover:bg-ink-700">
                <ArrowLeft size={18} aria-hidden="true" />
                {backLabel}
              </RadixDialog.Close>
              <RadixDialog.Title className="min-w-0 truncate px-2 font-display text-base font-semibold text-fog-50">
                {title}
              </RadixDialog.Title>
            </div>
            {header ? <div className="px-1 pt-2">{header}</div> : null}
          </div>
          <div className="gs-scroll min-h-0 flex-1 pb-[env(safe-area-inset-bottom)]">
            {children}
          </div>
        </RadixDialog.Content>
      </RadixDialog.Portal>
    </RadixDialog.Root>
  );
}
