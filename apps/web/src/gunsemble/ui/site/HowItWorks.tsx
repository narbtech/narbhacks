"use client";

import { browseTree, firearms, retailers } from "../../catalog";
import { makers } from "../../catalog/search";
import { CompatBadge } from "../kit/badge";
import { SectionHead, Wrap } from "./parts";

export function HowItWorks() {
  const tree = browseTree();
  const makerCount = makers().length;
  const researched = firearms.filter((f) => f.status === "researched").length;
  const types = tree.flatMap((c) => c.types);
  const classes = tree.map((c) => c.label.toLowerCase());
  const vettedSellers = retailers.filter(
    (r) => r.vetting.status === "vetted"
  ).length;
  const classList =
    classes.length > 1
      ? `${classes.slice(0, -1).join(", ")} and ${classes[classes.length - 1]}`
      : (classes[0] ?? "");

  const steps = [
    {
      title: "Find a firearm by name or category",
      body: `Customers search or browse ${firearms.length} firearms on file from ${makerCount} makers, across ${types.length} types of ${classList}. ${researched} are researched with manufacturer sources; the rest are listed by maker and model only, and are marked that way.`,
      detail: (
        <ul className="mt-4 flex flex-wrap gap-1.5">
          {types.slice(0, 6).map((t) => (
            <li
              key={t.id}
              className="rounded border border-ink-600 px-2 py-0.5 text-xs text-fog-300"
            >
              {t.label}{" "}
              <span className="gs-num text-fog-500">{t.firearms.length}</span>
            </li>
          ))}
          {types.length > 6 ? (
            <li className="px-1 py-0.5 text-xs text-fog-500">
              +{types.length - 6} more
            </li>
          ) : null}
        </ul>
      ),
    },
    {
      title: "Fit real accessories and see them at once",
      body: "Pick an optic, light, stock or muzzle device and it appears on the 3D model straight away. Break the model down to see how the parts sit together.",
    },
    {
      title: "See what is documented to fit",
      body: "Every accessory carries one of three fit states, worked out from manufacturer documentation and shown with its source.",
      detail: (
        <div className="mt-4 flex flex-wrap gap-1.5">
          <CompatBadge state="CONFIRMED" />
          <CompatBadge state="INCOMPATIBLE" />
          <CompatBadge state="UNVERIFIED" />
        </div>
      ),
    },
    {
      title: "Get taken to a vetted seller",
      body: `One button takes the customer to the manufacturer's page or a seller from the registry, for the exact item. ${vettedSellers} sellers and manufacturers in the registry have passed vetting so far.`,
    },
  ];

  return (
    <section
      id="how"
      aria-labelledby="how-title"
      className="scroll-mt-20 border-t border-ink-700 bg-ink-950 py-20 sm:py-28"
    >
      <Wrap>
        <SectionHead
          id="how-title"
          eyebrow="How it works"
          title="From the rack to the right accessory in four steps"
          lede="What your customer does in the configurator, on the counter kiosk or on their own phone."
        />
        <ol className="mt-14 grid gap-px overflow-hidden rounded-panel border border-ink-600 bg-ink-600 md:grid-cols-2 xl:grid-cols-4">
          {steps.map((s, i) => (
            <li
              key={s.title}
              className="relative flex flex-col bg-ink-900 p-6 sm:p-7"
            >
              <div className="flex items-center gap-3">
                <span className="gs-num text-sm font-semibold text-accent">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span aria-hidden="true" className="h-px flex-1 bg-ink-600" />
              </div>
              <h3 className="mt-5 font-display text-xl font-semibold leading-tight text-fog-50">
                {s.title}
              </h3>
              <p className="mt-3 text-[15px] leading-relaxed text-fog-300">
                {s.body}
              </p>
              {s.detail}
            </li>
          ))}
        </ol>
      </Wrap>
    </section>
  );
}
