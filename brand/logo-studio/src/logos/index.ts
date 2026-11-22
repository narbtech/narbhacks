import { CATEGORY_A } from "./category-a";
import { CATEGORY_B } from "./category-b";
import { CATEGORY_C } from "./category-c";
import { CATEGORY_D } from "./category-d";
import type { LogoConcept } from "./types";

export * from "./types";

/** Every concept, in number order. */
export const CONCEPTS: LogoConcept[] = [
  ...CATEGORY_A,
  ...CATEGORY_B,
  ...CATEGORY_C,
  ...CATEGORY_D,
].sort((a, b) => a.number - b.number);

export const conceptById = (id: string) => CONCEPTS.find((c) => c.id === id);
