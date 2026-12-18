import type { z } from "zod";
import type { ProductResearch } from "../../contracts";

/** Documented facts for products of the AK, bolt-action, shotgun, 1911, revolver, lever-action, rimfire and carbine platforms. */
export const RESEARCH_PLATFORMS: z.input<typeof ProductResearch>[] = [];
