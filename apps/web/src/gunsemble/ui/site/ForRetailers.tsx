"use client";

import {
  ArrowRight,
  DatabaseZap,
  EyeOff,
  Link2,
  MonitorSmartphone,
  Palette,
  Scale,
} from "lucide-react";
import { useTenant } from "../../state/tenant";
import { Button } from "../kit/button";
import { AppLink } from "../nav";
import { SectionHead, Wrap } from "./parts";

const FEATURES = [
  {
    Icon: EyeOff,
    title: "Your catalog, your call",
    text: "Hide any firearm or accessory your store does not want customers to see. Hidden entries drop out of what your customers can browse.",
  },
  {
    Icon: Palette,
    title: "Your name and accent colour",
    text: "Set your store name, tagline and accent colour in the dashboard, and the configurator and this page take them on.",
  },
  {
    Icon: Link2,
    title: "Builds customers bring to the counter",
    text: "Every build has a share link that reopens it exactly, so a customer can plan at home and show your staff what they mean.",
  },
  {
    Icon: Scale,
    title: "A fit engine you can audit",
    text: "Compatibility is decided by deterministic rules from recorded evidence, and every verdict carries its reasons and sources.",
  },
  {
    Icon: MonitorSmartphone,
    title: "Kiosk and phone friendly",
    text: "Large touch targets and a layout that works on a counter kiosk, a tablet and a customer's own phone.",
  },
  {
    Icon: DatabaseZap,
    title: "Ready for your inventory",
    text: "Every catalog record is validated against one schema, so store inventory and manufacturer feeds can be added as new sources.",
  },
];

export function ForRetailers() {
  const tenant = useTenant((s) => s.tenant);
  return (
    <section
      id="retailers"
      aria-labelledby="retailers-title"
      className="scroll-mt-20 border-t border-ink-700 bg-ink-900 py-20 sm:py-28"
    >
      <Wrap>
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <SectionHead
            id="retailers-title"
            eyebrow="For retailers"
            title="What your store gets"
            lede="Gunsemble is licensed to firearm stores, manufacturers and retail chains. Each store gets its own configuration: branding and what its customers can see."
          />
          <Button
            asChild
            variant="outline"
            size="lg"
            className="self-start lg:self-auto"
          >
            <AppLink to="dashboard">
              Open the dashboard demo
              <ArrowRight size={18} aria-hidden="true" />
            </AppLink>
          </Button>
        </div>

        <ul className="mt-14 grid gap-px overflow-hidden rounded-panel border border-ink-600 bg-ink-600 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ Icon, title, text }) => (
            <li key={title} className="bg-ink-850 p-6 sm:p-7">
              <Icon size={22} className="text-fog-300" aria-hidden="true" />
              <h3 className="mt-5 font-display text-lg font-semibold leading-tight text-fog-50">
                {title}
              </h3>
              <p className="mt-2 text-[15px] leading-relaxed text-fog-300">
                {text}
              </p>
            </li>
          ))}
        </ul>

        <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-panel border border-ink-600 bg-ink-950 px-5 py-4 text-sm text-fog-300">
          <span
            aria-hidden="true"
            className="h-5 w-5 shrink-0 rounded border border-fog-100/20"
            style={{ background: tenant.accent }}
          />
          <span className="min-w-0">
            This page is showing the branding for{" "}
            <span className="font-semibold text-fog-100">
              {tenant.storeName}
            </span>{" "}
            with accent{" "}
            <span className="font-mono text-fog-100">{tenant.accent}</span>.
            Change either in the dashboard and it updates here.
          </span>
        </div>
      </Wrap>
    </section>
  );
}
