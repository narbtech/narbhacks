"use client";

import { ExternalLink } from "lucide-react";
import { useId } from "react";
import type { Firearm, SourceRef } from "../../contracts";
import { selectActive, useProfile } from "../../state/profile";
import { sizeReport } from "../../state/sizing";
import { useStore } from "../../state/store";
import { cn } from "../kit/cn";
import { Switch } from "../kit/switch";
import { useDimensionLinesAvailable } from "./DimensionLines";
import {
  dimensionSummary,
  dimensionsView,
  isRetailer,
  type Units,
} from "./dimensionsFormat";
import { usePageUi } from "./uiState";

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

/** "2026-11-23" as "23 Nov 2026"; anything else is shown as it is. */
export function readDate(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return iso;
  const month = MONTHS[Number(m[2]) - 1];
  return month ? `${Number(m[3])} ${month} ${m[1]}` : iso;
}

const list = (words: string[]) =>
  words.length <= 1
    ? (words[0] ?? "")
    : `${words.slice(0, -1).join(", ")} and ${words[words.length - 1]}`;

/** What the model on screen has to do with the figures above it. */
function useSizeNote(firearm: Firearm): string {
  const def = useStore((s) => s.def);
  const figures = "Figures are the maker's published ones.";
  if (!def || def.id !== firearm.platform)
    return `${figures} The 3D model is illustrative.`;
  const report = sizeReport(def, firearm.id);
  if (!report.fit) {
    return report.reason
      ? `${figures} The 3D model is not sized to them (${report.reason}); it is illustrative.`
      : `${figures} The 3D model is illustrative and is not drawn to a published size for this model.`;
  }
  const fit = report.fit;
  const matched: string[] = [];
  if (fit.length === "overall") matched.push("overall length");
  if (fit.length === "barrel") matched.push("barrel length");
  if (fit.height) matched.push("height");
  if (fit.width) matched.push("width");
  return (
    `${figures} The 3D model is sized to the stated ${list(matched)} of the firearm as it ships; ` +
    "anything you add keeps its own size. " +
    (fit.widthSkipped
      ? "The stated width is not matched, because the shared model's controls and grips differ. "
      : "") +
    "Its details are illustrative."
  );
}

/** The switch that draws the stated figures over the model. */
function LinesSwitch() {
  const id = useId();
  const on = usePageUi((s) => s.showDimensions);
  const avail = useDimensionLinesAvailable();
  return (
    <div>
      <div className="flex min-h-11 items-center justify-between gap-3">
        <label
          htmlFor={id}
          className={cn("text-sm text-fog-100", !avail.ok && "text-fog-500")}
        >
          Show dimensions on the model
        </label>
        <Switch
          id={id}
          checked={on}
          disabled={!avail.ok}
          aria-describedby={avail.ok ? undefined : `${id}-why`}
          onCheckedChange={(v) => usePageUi.getState().setShowDimensions(v)}
        />
      </div>
      {avail.ok ? null : (
        <p id={`${id}-why`} className="text-xs text-fog-500">
          {avail.reason}
        </p>
      )}
    </div>
  );
}

function SourceLine({ source }: { source: SourceRef }) {
  return (
    <a
      href={source.url}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex min-h-6 items-center gap-1 rounded-sm text-accent underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      {source.publisher}, read {readDate(source.retrievedAt)}
      <ExternalLink size={11} aria-hidden="true" />
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

function useUnits(): Units {
  return useProfile((s) => selectActive(s)?.prefs.units) ?? "imperial";
}

/** One line of the most useful figures on file, e.g. "7.28 in long · 4.02 in barrel · 21.5 oz"; nothing when none. */
export function DimensionsSummary({
  firearm,
  className,
}: {
  firearm: Firearm;
  className?: string;
}) {
  const units = useUnits();
  const text = dimensionSummary(firearm, units);
  if (!text) return null;
  return <span className={cn("gs-num", className)}>{text}</span>;
}

/** A firearm's outside dimensions, each with the page it was read from. */
export function Dimensions({
  firearm,
  className,
}: {
  firearm: Firearm;
  className?: string;
}) {
  const units = useUnits();
  const view = dimensionsView(firearm, units);
  const retailer = view.sources.filter(isRetailer);
  const sizeNote = useSizeNote(firearm);
  return (
    <section aria-label="Dimensions" className={cn("space-y-2", className)}>
      <h3 className="gs-eyebrow">Dimensions</h3>
      {view.any ? (
        <>
          <dl className="divide-y divide-ink-600/70 rounded-md border border-ink-600">
            {view.lines.map((l) => (
              <div
                key={l.key}
                className="grid min-h-10 grid-cols-[minmax(0,5fr)_minmax(0,6fr)] items-baseline gap-3 px-3 py-2"
              >
                <dt className="text-xs text-fog-400">{l.label}</dt>
                <dd className="min-w-0 text-sm">
                  {l.primary ? (
                    <>
                      <span className="gs-num font-display font-medium text-fog-50">
                        {l.primary}
                      </span>{" "}
                      <span className="gs-num whitespace-nowrap text-xs text-fog-400">
                        {l.secondary}
                      </span>
                    </>
                  ) : (
                    <span className="text-fog-500">Not on file</span>
                  )}
                </dd>
              </div>
            ))}
          </dl>
          {view.conditions ? (
            <p className="text-xs leading-relaxed text-fog-400">
              {view.conditions}
            </p>
          ) : null}
          <p className="text-xs leading-relaxed text-fog-400">
            Source{view.sources.length > 1 ? "s" : ""}:{" "}
            {view.sources.map((s, i) => (
              <span key={s.url}>
                {i > 0 ? "; " : ""}
                <SourceLine source={s} />
              </span>
            ))}
          </p>
          {retailer.length > 0 ? (
            <p className="text-xs leading-relaxed text-warn">
              From a retailer's listing, not the maker
              {view.sources.length > 1 ? ` (${retailer[0]?.publisher})` : ""}.
            </p>
          ) : null}
        </>
      ) : (
        <p className="text-sm text-fog-300">
          No dimensions on file yet for this model
        </p>
      )}
      <LinesSwitch />
      <p className="text-xs leading-relaxed text-fog-500">{sizeNote}</p>
    </section>
  );
}
