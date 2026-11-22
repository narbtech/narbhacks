import type { z } from "zod";
import type { ShipRule } from "../../contracts";

/** Sourced shipping and possession restrictions by state. */
export const SHIP_RULES: z.input<typeof ShipRule>[] = [];
