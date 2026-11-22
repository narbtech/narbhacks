"use client";

import { TriangleAlert } from "lucide-react";
import type { Verdict } from "../../contracts";
import { CompatBadge } from "../kit/badge";
import { cn } from "../kit/cn";
import { SectionTitle, SourceLink } from "./shared";

/** The verdict on one item: headline, every reason with its source, and a notice when unverified. */
export function FitmentBlock({ verdict }: { verdict: Verdict }) {
  return (
    <section>
      <SectionTitle>Fitment verification</SectionTitle>
      <div
        className={cn(
          "rounded-md border p-3",
          verdict.state === "CONFIRMED"
            ? "border-ok/35"
            : verdict.state === "INCOMPATIBLE"
              ? "border-bad/40"
              : "border-warn/40"
        )}
      >
        <CompatBadge state={verdict.state} />
        <p className="mt-2 text-sm font-medium leading-snug text-fog-50">
          {verdict.headline}
        </p>
        {verdict.reasons.length ? (
          <ul className="mt-2 space-y-2 border-t border-ink-600/70 pt-2">
            {verdict.reasons.map((r) => (
              <li
                key={`${r.code}:${r.text}`}
                className="text-sm leading-relaxed text-fog-300"
              >
                {r.text}
                {r.source ? (
                  <span className="mt-0.5 block">
                    <SourceLink source={r.source} />
                  </span>
                ) : null}
              </li>
            ))}
          </ul>
        ) : null}
        {verdict.state === "UNVERIFIED" ? (
          <p className="mt-3 flex gap-2 rounded bg-warn/10 px-2.5 py-2 text-xs leading-relaxed text-warn">
            <TriangleAlert
              size={14}
              className="mt-px shrink-0"
              aria-hidden="true"
            />
            We found no documented fit for this combination. The retailer or the
            manufacturer must confirm physical fit before you buy.
          </p>
        ) : null}
      </div>
    </section>
  );
}
