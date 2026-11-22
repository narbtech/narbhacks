import type { PlatformDef } from "../types";

/** Not built yet: the loader reports this and the platform is simply not offered. */
export const BULLPUP: PlatformDef = (() => {
  throw new Error("The bullpup rifle platform is not built yet.");
})();
