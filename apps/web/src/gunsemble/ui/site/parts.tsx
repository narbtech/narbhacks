"use client";

import type { ReactNode } from "react";
import { cn } from "../kit/cn";

/** Section heading in the drawing style: an eyebrow on a dimension line, then the title. */
export function SectionHead({
  eyebrow,
  title,
  lede,
  className,
  id,
}: {
  eyebrow: string;
  title: ReactNode;
  lede?: ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <header className={cn("max-w-3xl", className)}>
      <div className="flex items-center gap-3">
        <span aria-hidden="true" className="h-3 w-px bg-accent" />
        <p className="gs-eyebrow text-fog-300">{eyebrow}</p>
        <span aria-hidden="true" className="h-px w-16 bg-ink-500" />
      </div>
      <h2
        id={id}
        className="mt-4 text-balance font-display text-3xl font-semibold leading-[1.05] tracking-tight text-fog-50 sm:text-[2.6rem]"
      >
        {title}
      </h2>
      {lede ? (
        <p className="mt-4 max-w-2xl text-pretty text-base leading-relaxed text-fog-300 sm:text-[17px]">
          {lede}
        </p>
      ) : null}
    </header>
  );
}

/** Registration marks in the four corners of a framed area. */
export function CropMarks({ className }: { className?: string }) {
  const mark = "absolute h-3 w-3 border-fog-400/60";
  return (
    <span
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0", className)}
    >
      <span className={cn(mark, "left-2 top-2 border-l border-t")} />
      <span className={cn(mark, "right-2 top-2 border-r border-t")} />
      <span className={cn(mark, "bottom-2 left-2 border-b border-l")} />
      <span className={cn(mark, "bottom-2 right-2 border-b border-r")} />
    </span>
  );
}

/** Page-width container. */
export function Wrap({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn("mx-auto w-full max-w-[1320px] px-4 sm:px-8", className)}
    >
      {children}
    </div>
  );
}
