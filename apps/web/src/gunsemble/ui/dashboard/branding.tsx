"use client";

import { ChevronRight, ExternalLink, RotateCcw } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { DEFAULT_TENANT, useTenant } from "../../state/tenant";
import { Mark } from "../kit/brand";
import { Button } from "../kit/button";
import { cn } from "../kit/cn";
import { Dialog } from "../kit/dialog";
import { Input } from "../kit/input";
import { AppLink } from "../nav";

const HEX = /^#[0-9a-fA-F]{6}$/;
const SWATCHES = [
  { hex: "#2e9bff", name: "Gunsemble blue" },
  { hex: "#3ddc97", name: "Green" },
  { hex: "#f5b942", name: "Amber" },
  { hex: "#ff7a45", name: "Orange" },
  { hex: "#c084fc", name: "Violet" },
  { hex: "#e6ebf2", name: "Silver" },
];

/** Store name, tagline and accent, saved as they are typed when valid, with a live preview. */
export function BrandingPanel() {
  const tenant = useTenant((s) => s.tenant);
  const update = useTenant((s) => s.update);
  const reset = useTenant((s) => s.reset);
  const [name, setName] = useState(tenant.storeName);
  const [tagline, setTagline] = useState(tenant.tagline);
  const [accent, setAccent] = useState(tenant.accent);
  const [confirming, setConfirming] = useState(false);
  const [more, setMore] = useState(false);
  const ids = { name: useId(), tag: useId(), accent: useId() };

  // follow the store when it changes elsewhere (reset, another tab's save on reload)
  useEffect(() => {
    setName(tenant.storeName);
    setTagline(tenant.tagline);
    setAccent(tenant.accent);
  }, [tenant.storeName, tenant.tagline, tenant.accent]);

  const nameOk = name.trim().length > 0 && name.length <= 60;
  const taglineOk = tagline.length <= 120;
  const accentOk = HEX.test(accent);

  const previewName = nameOk ? name : tenant.storeName;
  const previewTag = taglineOk ? tagline : tenant.tagline;
  const previewAccent = accentOk ? accent : tenant.accent;

  const dirty =
    tenant.storeName !== DEFAULT_TENANT.storeName ||
    tenant.tagline !== DEFAULT_TENANT.tagline ||
    tenant.accent.toLowerCase() !== DEFAULT_TENANT.accent ||
    tenant.hiddenFirearmIds.length > 0 ||
    tenant.hiddenProductIds.length > 0;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="space-y-5 rounded-lg border border-ink-600 bg-ink-850 p-5">
        <div>
          <label htmlFor={ids.name} className="gs-eyebrow">
            Store name
          </label>
          <Input
            id={ids.name}
            className="mt-1.5"
            value={name}
            maxLength={60}
            aria-invalid={!nameOk}
            onChange={(e) => {
              setName(e.target.value);
              if (e.target.value.trim()) update({ storeName: e.target.value });
            }}
          />
          {!nameOk ? (
            <p className="mt-1 text-xs text-bad">
              Enter a store name (up to 60 characters). The last valid name is
              still in use.
            </p>
          ) : null}
        </div>
        <div>
          <p className="gs-eyebrow">Accent colour</p>
          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            {SWATCHES.map((s) => {
              const active = previewAccent.toLowerCase() === s.hex;
              return (
                <button
                  key={s.hex}
                  type="button"
                  aria-label={`${s.name} ${s.hex}`}
                  aria-pressed={active}
                  onClick={() => {
                    setAccent(s.hex);
                    update({ accent: s.hex });
                  }}
                  className={cn(
                    "grid h-10 w-10 place-items-center rounded-md border-2",
                    active
                      ? "border-fog-50"
                      : "border-ink-600 hover:border-fog-400"
                  )}
                >
                  <span
                    className="block h-6 w-6 rounded"
                    style={{ background: s.hex }}
                  />
                </button>
              );
            })}
            <input
              type="color"
              aria-label="Pick a custom accent colour"
              value={accentOk ? accent.toLowerCase() : tenant.accent}
              onChange={(e) => {
                setAccent(e.target.value);
                update({ accent: e.target.value });
              }}
              className="h-10 w-12 cursor-pointer rounded-md border border-ink-500 bg-ink-900 p-1"
            />
          </div>
        </div>
        <div>
          <button
            type="button"
            onClick={() => setMore(!more)}
            aria-expanded={more}
            className="flex min-h-10 items-center gap-2 rounded-md text-left font-display text-sm font-semibold text-fog-100 outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <ChevronRight
              size={16}
              aria-hidden="true"
              className={cn(
                "transition-transform motion-reduce:transition-none",
                more && "rotate-90"
              )}
            />
            More branding options
            <span className="text-xs font-normal text-fog-400">
              tagline, exact colour code, reset
            </span>
          </button>
          {more ? (
            <div className="mt-3 space-y-5">
              <div>
                <label htmlFor={ids.tag} className="gs-eyebrow">
                  Tagline
                </label>
                <Input
                  id={ids.tag}
                  className="mt-1.5"
                  value={tagline}
                  maxLength={120}
                  onChange={(e) => {
                    setTagline(e.target.value);
                    update({ tagline: e.target.value });
                  }}
                />
              </div>
              <div>
                <label htmlFor={ids.accent} className="gs-eyebrow">
                  Accent colour code
                </label>
                <div className="mt-1.5">
                  <Input
                    id={ids.accent}
                    className="w-28 font-mono uppercase"
                    value={accent}
                    maxLength={7}
                    spellCheck={false}
                    aria-invalid={!accentOk}
                    aria-describedby={`${ids.accent}-help`}
                    onChange={(e) => {
                      setAccent(e.target.value);
                      if (HEX.test(e.target.value))
                        update({ accent: e.target.value });
                    }}
                  />
                </div>
                <p
                  id={`${ids.accent}-help`}
                  className={cn(
                    "mt-1 text-xs",
                    accentOk ? "text-fog-500" : "text-bad"
                  )}
                >
                  {accentOk
                    ? "Six-digit hex, for example #2e9bff."
                    : "Not saved yet: use six hex digits such as #2e9bff."}
                </p>
              </div>
              <div className="flex flex-wrap gap-2 border-t border-ink-600 pt-4">
                <Button
                  variant="outline"
                  onClick={() => setConfirming(true)}
                  disabled={!dirty}
                >
                  <RotateCcw size={16} aria-hidden="true" />
                  Reset to defaults
                </Button>
                {!dirty ? (
                  <p className="self-center text-xs text-fog-500">
                    Nothing to reset: branding and catalog are at their
                    defaults.
                  </p>
                ) : null}
              </div>
            </div>
          ) : null}
        </div>
      </div>

      <div className="min-w-0 space-y-3">
        <p className="gs-eyebrow">Live preview of the customer screen</p>
        <div
          className="overflow-hidden rounded-lg border border-ink-600 bg-ink-950"
          style={{ ["--gs-accent" as string]: previewAccent }}
        >
          <div className="flex items-center justify-between gap-3 border-b border-ink-600 bg-ink-850 px-4 py-3">
            <span className="inline-flex min-w-0 items-center gap-2.5 text-fog-50">
              <Mark />
              <span className="truncate font-display text-base font-semibold uppercase tracking-[0.22em]">
                {previewName}
              </span>
            </span>
            <span className="shrink-0 text-xs text-accent">Configurator</span>
          </div>
          <div className="space-y-4 p-5">
            <p className="font-display text-xl font-semibold tracking-wide text-fog-50">
              {previewTag || <span className="text-fog-500">(no tagline)</span>}
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex h-10 items-center rounded-md bg-accent px-4 text-sm font-medium text-accent-ink">
                Start a build
              </span>
              <span className="inline-flex h-10 items-center rounded-md border border-accent px-4 text-sm font-medium text-accent">
                Browse firearms
              </span>
              <span className="gs-eyebrow !text-accent">Active state</span>
            </div>
          </div>
        </div>
        <Button variant="primary" asChild>
          <AppLink to="configurator">
            Preview customer experience
            <ExternalLink size={16} aria-hidden="true" />
          </AppLink>
        </Button>
        <p className="text-xs text-fog-500">
          Opens the configurator with these settings and your hidden entries
          applied.
        </p>
      </div>

      <Dialog
        open={confirming}
        onOpenChange={setConfirming}
        title="Reset to defaults?"
        description="This restores the default store name, tagline and accent, and shows every firearm and product again."
        className="sm:!w-[min(92vw,460px)]"
      >
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="ghost" onClick={() => setConfirming(false)}>
            Keep my settings
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              reset();
              setConfirming(false);
            }}
          >
            Reset everything
          </Button>
        </div>
      </Dialog>
    </div>
  );
}
