"use client";

import * as RadixDialog from "@radix-ui/react-dialog";
import { Search, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "../kit/button";
import { SearchBox, typingIn } from "./SearchBox";

/** Phone search: a header button that opens the search full screen. */
export function SearchSheet() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (
        (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) ||
        (e.key === "/" && !typingIn(e.target))
      ) {
        e.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  return (
    <RadixDialog.Root open={open} onOpenChange={setOpen}>
      <RadixDialog.Trigger asChild>
        <Button
          size="icon"
          variant="ghost"
          aria-label="Search firearms, parts, makers"
        >
          <Search size={18} />
        </Button>
      </RadixDialog.Trigger>
      <RadixDialog.Portal>
        <RadixDialog.Content
          className="gs-root fixed inset-0 z-50 flex flex-col bg-ink-900 outline-none"
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            (e.currentTarget as HTMLElement | null)
              ?.querySelector<HTMLInputElement>("input")
              ?.focus();
          }}
        >
          <div className="flex items-center justify-between border-b border-ink-600 px-3 py-2">
            <RadixDialog.Title className="font-display text-base font-semibold tracking-wide">
              Search
            </RadixDialog.Title>
            <RadixDialog.Description className="sr-only">
              Find firearms, model lines, makers, parts and supplies.
            </RadixDialog.Description>
            <RadixDialog.Close asChild>
              <Button size="icon" variant="ghost" aria-label="Close search">
                <X size={18} />
              </Button>
            </RadixDialog.Close>
          </div>
          <SearchBox layout="sheet" onDone={() => setOpen(false)} />
        </RadixDialog.Content>
      </RadixDialog.Portal>
    </RadixDialog.Root>
  );
}
