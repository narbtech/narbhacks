import type { ReactNode } from "react";
import { CompatBadge } from "../kit/badge";
import type { TourAnchor } from "../tour";
import type { TourId } from "./control";

export type Side = "right" | "left" | "below" | "above";

export interface StepDef {
  id: string;
  /** `data-tour` names to try, in order. Empty with no selectors: a centred card with no spotlight. */
  anchors: TourAnchor[];
  /** Ordinary selectors tried after the anchors (kept as a permanent fallback). */
  selectors?: string[];
  title: string;
  body: (touch: boolean) => ReactNode;
  /** The target stays usable (no layer over it) so the customer can try the gesture. */
  interactive?: boolean;
  /** Scroll the target into the middle of the page first (landing page). */
  scroll?: boolean;
  /** Preferred sides for the card on a wide screen. */
  prefer?: Side[];
}

const FIT_ROWS = [
  {
    state: "CONFIRMED",
    text: "A source says it fits this firearm.",
  },
  {
    state: "UNVERIFIED",
    text: "Also called Check fit. No source confirms it yet, so ask before you buy.",
  },
  {
    state: "INCOMPATIBLE",
    text: "A source says it will not fit.",
  },
] as const;

const HOME: StepDef[] = [
  {
    id: "home-search",
    anchors: ["home-search"],
    selectors: ['form[aria-label="Search firearms"]'],
    title: "Find any firearm",
    body: () =>
      "Type a make or model, such as Glock 19 or Benelli M4, then pick it from the list to open it.",
    scroll: true,
    prefer: ["below", "right", "above", "left"],
  },
  {
    id: "home-model",
    anchors: ["home-model"],
    selectors: ['section[aria-label="Interactive 3D model"]'],
    title: "Turn the model",
    body: (touch) =>
      touch
        ? "This 3D model is live. Drag a finger across it to turn it. It is an illustration, not a photo."
        : "This 3D model is live. Click and drag it to turn it. It is an illustration, not a photo.",
    interactive: true,
    scroll: true,
    prefer: ["left", "right", "below", "above"],
  },
  {
    id: "home-launch",
    anchors: ["home-launch"],
    selectors: ['a[href$="/configurator"]'],
    title: "Open the configurator",
    body: () =>
      "This opens the full builder, where you can change parts and see what is documented to fit.",
    scroll: true,
    prefer: ["below", "right", "above", "left"],
  },
];

const CONFIGURATOR: StepDef[] = [
  {
    id: "stage",
    anchors: ["stage"],
    selectors: ["canvas"],
    title: "Move the model",
    body: (touch) =>
      touch
        ? "Drag one finger to turn it. Pinch to zoom, and drag with two fingers to slide it. Try it now."
        : "Drag to turn it. Scroll to zoom, and right-drag to slide it. Try it now.",
    interactive: true,
    prefer: ["right", "left", "below", "above"],
  },
  {
    id: "find",
    anchors: ["search", "firearm-name"],
    selectors: [
      '[aria-label="Search firearms, parts, makers"]',
      '[aria-label$="Choose another firearm"]',
      '[aria-label="Choose a firearm"]',
    ],
    title: "Find a firearm",
    body: (touch) =>
      touch
        ? "Search for a firearm, a part or a maker. Or tap the firearm's name to switch to another one."
        : "Search for a firearm, a part or a maker. Or click the firearm's name to switch to another one.",
    prefer: ["below", "right", "left", "above"],
  },
  {
    id: "parts",
    anchors: ["categories"],
    selectors: ['[aria-label="Parts by category"]'],
    title: "Change a part",
    body: (touch) =>
      touch
        ? "Open Parts, pick a category such as optics or grips, then tap a part to try it on the model."
        : "Pick a category here, such as optics or grips, then choose a part to try it on the model.",
    prefer: ["below", "right", "above", "left"],
  },
  {
    id: "fit",
    anchors: [],
    title: "What the fit labels mean",
    body: () => (
      <>
        <ul className="mt-2 space-y-2">
          {FIT_ROWS.map((r) => (
            <li key={r.state} className="flex flex-col items-start gap-1">
              <CompatBadge state={r.state} />
              <span className="text-[13px] leading-snug text-fog-300">
                {r.text}
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-[13px] leading-snug text-fog-200">
          The 3D model is illustrative. The retailer or maker confirms how a
          part physically fits.
        </p>
      </>
    ),
  },
  {
    id: "summary",
    anchors: ["summary"],
    selectors: ['[aria-label^="Your build:"]'],
    title: "Your build so far",
    body: () =>
      "See the parts you added, the estimated total, and how many parts still need a fit check.",
    prefer: ["left", "below", "right", "above"],
  },
  {
    id: "save",
    anchors: ["save", "share", "more"],
    selectors: ['[aria-label="More"]'],
    title: "Save and share",
    body: () =>
      "Save keeps this build so you can open it again. Share gives you a link and a picture to send.",
    prefer: ["below", "left", "right", "above"],
  },
  {
    id: "chat",
    anchors: ["chat"],
    title: "Ask what you are looking for",
    body: () =>
      "Open the chat tab and say what you need, like a red dot sight for a Glock 19.",
    prefer: ["above", "left", "right", "below"],
  },
  {
    id: "profile",
    anchors: ["profile"],
    title: "Your profile",
    body: () =>
      "Your profile and preferences are here, and you can replay this tour from the same menu.",
    prefer: ["below", "left", "right", "above"],
  },
];

export const TOURS: Record<TourId, StepDef[]> = {
  home: HOME,
  configurator: CONFIGURATOR,
};
