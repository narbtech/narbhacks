import type { PlatformDef } from "../types";

// Not built yet: importing this platform fails, so it is not offered.
export const BOLT: PlatformDef = (() => {
  throw new Error('Platform "bolt" is not built yet');
})();
