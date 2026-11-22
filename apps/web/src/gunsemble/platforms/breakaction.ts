import type { PlatformDef } from "../types";

/** Not built yet: the loader reports this and the platform is simply not offered. */
export const BREAKACTION: PlatformDef = (() => {
  throw new Error("The over/under shotgun platform is not built yet.");
})();
