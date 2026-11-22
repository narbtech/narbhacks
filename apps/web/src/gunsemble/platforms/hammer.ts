import type { PlatformDef } from "../types";

/** Not built yet: the loader reports this and the platform is simply not offered. */
export const HAMMER: PlatformDef = (() => {
  throw new Error("The hammer-fired pistol platform is not built yet.");
})();
