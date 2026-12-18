/**
 * Names of the places the tutorial points at. Interface components mark the
 * element with `data-tour="<name>"`; the tutorial looks them up at run time
 * and skips a step whose element is not on screen.
 */
export const TOUR_ANCHORS = [
  // landing page
  "home-search",
  "home-launch",
  "home-model",
  // configurator (both the desktop and the phone version mark the same names)
  "search",
  "firearm-name",
  "stage",
  "categories",
  "summary",
  "view-controls",
  "zoom",
  "save",
  "share",
  "more",
  // global
  "chat",
  "profile",
] as const;
export type TourAnchor = (typeof TOUR_ANCHORS)[number];

/** Spread onto an element: `<div {...tour("search")}>`. */
export const tour = (name: TourAnchor) => ({ "data-tour": name });
