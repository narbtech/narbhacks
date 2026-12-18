"use client";

import { ChevronDown } from "lucide-react";
import type { CompatState } from "../../contracts";
import { CompatBadge } from "../kit/badge";
import { cn } from "../kit/cn";
import { SectionHead, Wrap } from "./parts";

const STATES: {
  state: CompatState;
  text: string;
  rule: string;
  line: string;
}[] = [
  {
    state: "CONFIRMED",
    text: "The manufacturer documents it, and the source is shown.",
    rule: "A source supports the combination, or both sides document the same interface, each with its own source.",
    line: "bg-ok",
  },
  {
    state: "INCOMPATIBLE",
    text: "A source or the build's own dimensions rule it out.",
    rule: "A source says so, the build's dimensions rule it out, or the two sides document different values of an interface a firearm has only one of, such as a muzzle thread.",
    line: "bg-bad",
  },
  {
    state: "UNVERIFIED",
    text: "Nothing on file either way, so the customer is told to confirm.",
    rule: "Everything else. Silence from a manufacturer stays here; it is never upgraded because two parts look alike.",
    line: "bg-warn",
  },
];

export function Compatibility() {
  return (
    <section
      id="compatibility"
      aria-labelledby="compat-title"
      className="scroll-mt-20 border-t border-ink-700 bg-ink-900 py-20 sm:py-24"
    >
      <Wrap>
        <SectionHead
          id="compat-title"
          eyebrow="Compatibility you can trust"
          title="Nothing is marked compatible without a manufacturer source"
        />
        <ul className="mt-10 grid gap-3 md:grid-cols-3">
          {STATES.map((s) => (
            <li
              key={s.state}
              className="relative overflow-hidden rounded-panel border border-ink-600 bg-ink-850 p-5 pl-6"
            >
              <span
                aria-hidden="true"
                className={cn("absolute inset-y-0 left-0 w-[3px]", s.line)}
              />
              <CompatBadge state={s.state} className="text-xs" />
              <p className="mt-3 text-[15px] leading-relaxed text-fog-100">
                {s.text}
              </p>
            </li>
          ))}
        </ul>
        <details className="group mt-4 rounded-panel border border-ink-600 bg-ink-950/60">
          <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-5 py-3 text-sm text-fog-300 hover:text-fog-50 [&::-webkit-details-marker]:hidden">
            How each state is decided
            <ChevronDown
              size={16}
              className="shrink-0 transition-transform group-open:rotate-180"
              aria-hidden="true"
            />
          </summary>
          <div className="grid gap-3 border-t border-ink-600 px-5 py-4 text-sm leading-relaxed text-fog-300">
            <p>
              A deterministic engine decides from recorded evidence only. No AI
              output is consulted for the verdict, and the same build always
              gets the same answer from the same catalog.
            </p>
            <ul className="grid gap-2 font-mono text-[12px] text-fog-400">
              {STATES.map((s) => (
                <li key={s.state} className="flex flex-wrap gap-2">
                  <CompatBadge state={s.state} short />
                  <span className="min-w-0 flex-1">{s.rule}</span>
                </li>
              ))}
            </ul>
            <p>
              The verdict is about documentation, not safety. Physical fit is
              for the retailer or manufacturer to confirm.
            </p>
          </div>
        </details>
      </Wrap>
    </section>
  );
}
