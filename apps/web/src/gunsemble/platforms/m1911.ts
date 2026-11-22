import type { PlatformDef } from "../types";

// Not built yet: importing this platform fails, so it is not offered.
export const M1911: PlatformDef = (() => {
  throw new Error('Platform "m1911" is not built yet');
})();
