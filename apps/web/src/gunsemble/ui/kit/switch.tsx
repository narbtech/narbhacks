"use client";

import * as RadixSwitch from "@radix-ui/react-switch";
import type { ComponentProps } from "react";
import { cn } from "./cn";

export function Switch({
  className,
  ...props
}: ComponentProps<typeof RadixSwitch.Root>) {
  return (
    <RadixSwitch.Root
      className={cn(
        "relative h-6 w-11 shrink-0 rounded-full border border-ink-500 bg-ink-700 transition-colors data-[state=checked]:border-accent data-[state=checked]:bg-accent/30",
        className
      )}
      {...props}
    >
      <RadixSwitch.Thumb className="block h-4 w-4 translate-x-[3px] rounded-full bg-fog-400 transition-transform data-[state=checked]:translate-x-[23px] data-[state=checked]:bg-accent" />
    </RadixSwitch.Root>
  );
}
