"use client";

import { ChevronDown } from "lucide-react";
import { familyOf, variantsOf } from "../../catalog/search";
import type { Firearm } from "../../contracts";
import { cn } from "../kit/cn";
import { Menu, MenuContent, MenuRadio, MenuTrigger } from "../kit/menu";
import { chooseFirearm } from "./actions";
import { firearmLine, useHiddenIds } from "./shared";

/** "Glock 19 · Gen5 MOS · 7 variants": switch to another variant of the same model line. */
export function VariantPicker({
  firearm,
  className,
}: {
  firearm: Firearm;
  className?: string;
}) {
  const hidden = useHiddenIds();
  const variants = variantsOf(firearm).filter(
    (f) => f.id === firearm.id || !hidden.firearms.has(f.id)
  );
  if (variants.length < 2) return null;
  const family = familyOf(firearm);
  const which =
    [firearm.generation, firearm.variant].filter(Boolean).join(" ") ||
    firearm.model;
  return (
    <Menu>
      <MenuTrigger asChild>
        <button
          type="button"
          aria-label={`${family}, ${which}. Choose another of ${variants.length} variants`}
          className={cn(
            "inline-flex min-h-9 max-w-full items-center gap-1.5 rounded-md border border-ink-500 px-2.5 text-left text-xs text-fog-300 hover:border-accent hover:text-fog-50",
            className
          )}
        >
          <span className="truncate">
            {family} · <span className="text-fog-50">{which}</span> ·{" "}
            {variants.length} variants
          </span>
          <ChevronDown size={13} className="shrink-0" aria-hidden="true" />
        </button>
      </MenuTrigger>
      <MenuContent
        label={`${family} variants`}
        align="start"
        className="gs-scroll max-h-[60dvh] w-[min(360px,90vw)]"
      >
        <MenuRadio
          value={firearm.id}
          onValueChange={(id) => {
            if (id !== firearm.id) void chooseFirearm(id);
          }}
          options={variants.map((v) => ({
            value: v.id,
            label: v.model,
            hint:
              firearmLine(v) ||
              (v.status === "listed" ? "not yet researched" : undefined),
          }))}
        />
      </MenuContent>
    </Menu>
  );
}
