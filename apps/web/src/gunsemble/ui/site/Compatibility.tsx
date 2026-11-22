"use client";

import { FileText, ShieldCheck } from "lucide-react";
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
    text: "The manufacturer's documentation supports this combination, and the source is shown right next to it.",
    rule: "A source supports it, or both sides document the same interface, each with its own source.",
    line: "bg-ok",
  },
  {
    state: "INCOMPATIBLE",
    text: "A source rules it out, or the build's own dimensions do, so it is not offered as a fit.",
    rule: "A source says so, or the two sides document different values of an interface a firearm has only one of, such as a muzzle thread.",
    line: "bg-bad",
  },
  {
    state: "UNVERIFIED",
    text: "Nothing on file confirms or rules it out, so the customer sees a notice to confirm fit with the retailer or manufacturer.",
    rule: "Everything else. Silence from a manufacturer stays here; it is never upgraded because two parts look alike.",
    line: "bg-warn",
  },
];

export function Compatibility() {
  return (
    <section
      id="compatibility"
      aria-labelledby="compat-title"
      className="scroll-mt-20 border-t border-ink-700 bg-ink-900 py-20 sm:py-28"
    >
      <Wrap className="grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <div>
          <SectionHead
            id="compat-title"
            eyebrow="Compatibility you can trust"
            title="Three fit states, and the software never blurs them"
            lede="Fit is decided by a deterministic engine from recorded evidence only. No AI output is consulted for the verdict, and the same build always gets the same answer."
          />
          <div className="mt-8 flex gap-4 rounded-panel border border-accent/40 bg-accent/5 p-5">
            <ShieldCheck
              size={22}
              className="mt-0.5 shrink-0 text-accent"
              aria-hidden="true"
            />
            <div>
              <p className="font-display text-lg font-semibold leading-snug text-fog-50">
                Nothing is ever marked compatible without a manufacturer source.
              </p>
              <p className="mt-2 text-sm leading-relaxed text-fog-300">
                The verdict is about documentation, not safety. Physical fit is
                for the retailer or manufacturer to confirm.
              </p>
            </div>
          </div>
        </div>

        <ul className="flex flex-col gap-3">
          {STATES.map((s) => (
            <li
              key={s.state}
              className="relative overflow-hidden rounded-panel border border-ink-600 bg-ink-850 p-5 pl-7 sm:p-6 sm:pl-8"
            >
              <span
                aria-hidden="true"
                className={cn("absolute inset-y-0 left-0 w-[3px]", s.line)}
              />
              <div className="flex flex-wrap items-center gap-3">
                <CompatBadge state={s.state} className="text-xs" />
              </div>
              <p className="mt-3 text-[16px] leading-relaxed text-fog-100">
                {s.text}
              </p>
              <p className="mt-3 flex gap-2 border-t border-ink-600 pt-3 font-mono text-[12px] leading-relaxed text-fog-400">
                <FileText
                  size={13}
                  className="mt-0.5 shrink-0"
                  aria-hidden="true"
                />
                <span>
                  <span className="text-fog-500">Rule: </span>
                  {s.rule}
                </span>
              </p>
            </li>
          ))}
        </ul>
      </Wrap>
    </section>
  );
}
