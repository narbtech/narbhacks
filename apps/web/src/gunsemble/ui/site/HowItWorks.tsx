"use client";

import { firearms } from "../../catalog";
import { makers } from "../../catalog/search";
import { SectionHead, Wrap } from "./parts";

export function HowItWorks() {
  const steps = [
    {
      title: "Find it",
      body: `Search ${firearms.length} firearms from ${makers().length} makers, by name or by type.`,
    },
    {
      title: "Fit it",
      body: "Pick an optic, light or stock and it appears on the 3D model at once.",
    },
    {
      title: "Check it",
      body: "Every accessory shows whether its fit is documented, with the source.",
    },
    {
      title: "Get it",
      body: "One tap to the exact item, at the maker or at a seller from the registry.",
    },
  ];

  return (
    <section
      id="how"
      aria-labelledby="how-title"
      className="scroll-mt-20 border-t border-ink-700 bg-ink-950 py-20 sm:py-24"
    >
      <Wrap>
        <SectionHead
          id="how-title"
          eyebrow="How it works"
          title="Four steps from search to seller"
        />
        <ol className="mt-12 grid gap-px overflow-hidden rounded-panel border border-ink-600 bg-ink-600 sm:grid-cols-2 xl:grid-cols-4">
          {steps.map((s, i) => (
            <li key={s.title} className="flex flex-col bg-ink-900 p-6">
              <div className="flex items-center gap-3">
                <span className="gs-num text-sm font-semibold text-accent">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span aria-hidden="true" className="h-px flex-1 bg-ink-600" />
              </div>
              <h3 className="mt-4 font-display text-2xl font-semibold text-fog-50">
                {s.title}
              </h3>
              <p className="mt-2 text-[15px] leading-relaxed text-fog-300">
                {s.body}
              </p>
            </li>
          ))}
        </ol>
      </Wrap>
    </section>
  );
}
