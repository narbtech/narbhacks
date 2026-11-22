import type { PlatformDef } from "../types";

/** Not built yet: the loader reports this and the platform is simply not offered. */
export const CLASSIC: PlatformDef = (() => {
  throw new Error("The classic semi-automatic rifle platform is not built yet.");
})();
