"use client";

import { Check, Copy, Link2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useStore } from "../../state/store";
import { Button } from "../kit/button";
import { Dialog } from "../kit/dialog";
import { Input } from "../kit/input";
import { useNav } from "../nav";
import type { DialogProps } from "./contracts";

export function ShareDialog({ open, onOpenChange }: DialogProps) {
  const nav = useNav();
  const build = useStore((s) => s.build);
  const [copied, setCopied] = useState<"idle" | "yes" | "refused">("idle");

  // biome-ignore lint/correctness/useExhaustiveDependencies: build changes the code
  const code = useMemo(
    () => (open ? useStore.getState().code() : null),
    [open, build]
  );
  const link = useMemo(() => {
    if (!code || typeof window === "undefined") return "";
    return new URL(
      nav.href("configurator", code),
      window.location.href
    ).toString();
  }, [code, nav]);

  useEffect(() => {
    if (!open) setCopied("idle");
  }, [open]);

  useEffect(() => {
    if (copied !== "yes") return;
    const t = window.setTimeout(() => setCopied("idle"), 2500);
    return () => window.clearTimeout(t);
  }, [copied]);

  const copy = async () => {
    (
      document.getElementById("gs-share-link") as HTMLInputElement | null
    )?.select();
    try {
      await navigator.clipboard.writeText(link);
      setCopied("yes");
    } catch {
      setCopied("refused");
      (
        document.getElementById("gs-share-link") as HTMLInputElement | null
      )?.select();
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Share this build"
      description="Anyone with the link sees the build you have on screen."
    >
      {!link ? (
        <p className="text-sm text-fog-400">
          There is no build to share yet. Open a firearm first.
        </p>
      ) : (
        <div className="flex flex-col gap-4">
          <div>
            <label htmlFor="gs-share-link" className="gs-eyebrow">
              Link
            </label>
            <div className="mt-1.5 flex flex-col gap-2 sm:flex-row">
              <Input
                id="gs-share-link"
                readOnly
                value={link}
                onFocus={(e) => e.currentTarget.select()}
                className="font-mono text-xs"
              />
              <Button variant="primary" onClick={copy} className="sm:w-32">
                {copied === "yes" ? (
                  <Check size={16} aria-hidden="true" />
                ) : (
                  <Copy size={16} aria-hidden="true" />
                )}
                {copied === "yes" ? "Copied" : "Copy link"}
              </Button>
            </div>
            <output aria-live="polite" className="mt-2 min-h-5 text-xs">
              {copied === "yes" ? (
                <span className="text-ok">Link copied to your clipboard.</span>
              ) : null}
              {copied === "refused" ? (
                <span className="text-warn">
                  Your browser did not allow copying. The link is selected
                  above: press Ctrl+C (Cmd+C on a Mac) to copy it by hand.
                </span>
              ) : null}
            </output>
          </div>

          <p className="flex items-start gap-2 text-sm text-fog-300">
            <Link2
              size={16}
              className="mt-0.5 shrink-0 text-fog-400"
              aria-hidden="true"
            />
            The link reopens this exact build. Nothing is stored on a server:
            the build is written into the link itself.
          </p>

          <div>
            <p className="gs-eyebrow">Build code</p>
            <code className="mt-1.5 block break-all rounded-md border border-ink-600 bg-ink-900 px-3 py-2 font-mono text-xs text-fog-300">
              {code}
            </code>
          </div>
        </div>
      )}
    </Dialog>
  );
}
