"use client";

import * as RadixDialog from "@radix-ui/react-dialog";
import { Search } from "lucide-react";
import { useEffect } from "react";
import { Button } from "../kit/button";
import { tour } from "../tour";
import { SearchBox, typingIn } from "./SearchBox";
import { BackButton } from "./shared";
import { usePageUi } from "./uiState";

/**
 * Search, full screen with the keyboard up. Open state lives with the other
 * views, so Back (on screen, in the browser or the phone's gesture) closes it.
 * `trigger` renders the header's search button.
 */
export function SearchSheet({ trigger = true }: { trigger?: boolean }) {
  const open = usePageUi((s) => s.searchOpen);
  const setOpen = usePageUi((s) => s.setSearchOpen);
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
  }, [setOpen]);
  return (
    <RadixDialog.Root open={open} onOpenChange={setOpen}>
      {trigger ? (
        <RadixDialog.Trigger asChild>
          <Button
            size="icon"
            variant="ghost"
            aria-label="Search firearms, parts, makers"
            {...tour("search")}
          >
            <Search size={18} />
          </Button>
        </RadixDialog.Trigger>
      ) : null}
      <RadixDialog.Portal>
        <RadixDialog.Content
          className="gs-root fixed inset-0 z-50 flex flex-col bg-ink-900 pt-[env(safe-area-inset-top)] outline-none"
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            (e.currentTarget as HTMLElement | null)
              ?.querySelector<HTMLInputElement>("input")
              ?.focus();
          }}
        >
          <div className="flex items-center gap-2 border-b border-ink-600 px-2 py-1.5">
            <BackButton onClick={() => setOpen(false)} />
            <RadixDialog.Title className="font-display text-base font-semibold tracking-wide">
              Search
            </RadixDialog.Title>
            <RadixDialog.Description className="sr-only">
              Find firearms, model lines, makers, parts and supplies.
            </RadixDialog.Description>
          </div>
          <SearchBox layout="sheet" onDone={() => setOpen(false)} />
        </RadixDialog.Content>
      </RadixDialog.Portal>
    </RadixDialog.Root>
  );
}
