"use client";

import { Boxes, Factory, KeyRound, Monitor, Plug } from "lucide-react";
import { Badge } from "../kit/badge";
import { Button } from "../kit/button";

const ITEMS = [
  {
    Icon: Boxes,
    title: "Store inventory feed",
    text: "Your stock and prices would replace the sample prices, so a customer sees what you can sell and at what price.",
  },
  {
    Icon: Factory,
    title: "Manufacturer catalog feed",
    text: "Maker catalogs would keep part numbers, MSRP and fitment statements current, each with its source.",
  },
  {
    Icon: KeyRound,
    title: "Sign-in for staff",
    text: "Dashboard access would need staff accounts. Today anyone with this browser can change these settings.",
  },
  {
    Icon: Plug,
    title: "Embed on your site",
    text: "The configurator would run inside your store's own pages with your branding.",
  },
  {
    Icon: Monitor,
    title: "Kiosk mode",
    text: "A locked, in-store screen that resets between customers.",
  },
];

export function IntegrationsPanel() {
  return (
    <ul className="grid gap-3 md:grid-cols-2">
      {ITEMS.map(({ Icon, title, text }) => (
        <li
          key={title}
          className="flex gap-3 rounded-lg border border-ink-600 bg-ink-850 p-4"
        >
          <Icon
            size={20}
            aria-hidden="true"
            className="mt-0.5 shrink-0 text-fog-400"
          />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-display font-semibold text-fog-50">
                {title}
              </h3>
              <Badge>Planned</Badge>
            </div>
            <p className="mt-1 text-sm text-fog-400">{text}</p>
            <Button size="sm" className="mt-3" disabled>
              Planned
            </Button>
          </div>
        </li>
      ))}
    </ul>
  );
}
