"use client";

import * as RadixMenu from "@radix-ui/react-dropdown-menu";
import { Check } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "./cn";

/** Drop-down menu: wrap the trigger button in `MenuTrigger asChild`. */
export const Menu = RadixMenu.Root;
export const MenuTrigger = RadixMenu.Trigger;

export function MenuContent({
  className,
  label,
  children,
  ...props
}: ComponentProps<typeof RadixMenu.Content> & { label?: string }) {
  return (
    <RadixMenu.Portal>
      <RadixMenu.Content
        sideOffset={8}
        collisionPadding={8}
        className={cn(
          "gs-root gs-glass z-[60] max-h-[var(--radix-dropdown-menu-content-available-height)] min-w-44 overflow-y-auto overscroll-contain bg-ink-850/95 p-1 shadow-panel",
          className
        )}
        {...props}
      >
        {label ? (
          <RadixMenu.Label className="gs-eyebrow px-2.5 pb-1 pt-1.5">
            {label}
          </RadixMenu.Label>
        ) : null}
        {children}
      </RadixMenu.Content>
    </RadixMenu.Portal>
  );
}

const item =
  "flex min-h-10 cursor-pointer select-none items-center gap-2.5 rounded-md px-2.5 text-sm text-fog-100 outline-none data-[highlighted]:bg-ink-700 data-[disabled]:pointer-events-none data-[disabled]:opacity-40";

export function MenuItem({
  className,
  ...props
}: ComponentProps<typeof RadixMenu.Item>) {
  return <RadixMenu.Item className={cn(item, className)} {...props} />;
}

/** One choice of several; shows a check against the current one. */
export function MenuRadio({
  value,
  onValueChange,
  options,
}: {
  value: string;
  onValueChange(value: string): void;
  options: { value: string; label: string; hint?: ReactNode }[];
}) {
  return (
    <RadixMenu.RadioGroup value={value} onValueChange={onValueChange}>
      {options.map((o) => (
        <RadixMenu.RadioItem key={o.value} value={o.value} className={item}>
          <span className="grid w-4 place-items-center text-accent">
            <RadixMenu.ItemIndicator>
              <Check size={14} />
            </RadixMenu.ItemIndicator>
          </span>
          <span className="flex-1">{o.label}</span>
          {o.hint ? (
            <span className="text-xs text-fog-500">{o.hint}</span>
          ) : null}
        </RadixMenu.RadioItem>
      ))}
    </RadixMenu.RadioGroup>
  );
}

/** An on/off choice; shows a check when on. */
export function MenuCheck({
  checked,
  onCheckedChange,
  children,
  disabled,
}: {
  checked: boolean;
  onCheckedChange(checked: boolean): void;
  children: ReactNode;
  disabled?: boolean;
}) {
  return (
    <RadixMenu.CheckboxItem
      checked={checked}
      disabled={disabled}
      onCheckedChange={onCheckedChange}
      onSelect={(e) => e.preventDefault()}
      className={item}
    >
      <span className="grid w-4 place-items-center text-accent">
        <RadixMenu.ItemIndicator>
          <Check size={14} />
        </RadixMenu.ItemIndicator>
      </span>
      <span className="flex-1">{children}</span>
    </RadixMenu.CheckboxItem>
  );
}

export function MenuSeparator() {
  return <RadixMenu.Separator className="my-1 h-px bg-ink-600" />;
}

export function MenuLabel({ children }: { children: ReactNode }) {
  return (
    <RadixMenu.Label className="gs-eyebrow px-2.5 pb-1 pt-1.5">
      {children}
    </RadixMenu.Label>
  );
}
