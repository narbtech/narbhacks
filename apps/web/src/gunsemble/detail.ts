import type { Quality } from "./state/store";

/**
 * The quality tier, for code that sizes its work by it without importing the
 * store: the smooth (signed-distance) part meshes and the largest surface
 * maps. The store registers itself here when it is created; without one
 * (tests, scripts) everything is built at full detail.
 */
let read: () => Quality = () => "high";

export function setQualitySource(source: () => Quality): void {
  read = source;
}

export function currentQuality(): Quality {
  try {
    return read() || "high";
  } catch {
    return "high";
  }
}
