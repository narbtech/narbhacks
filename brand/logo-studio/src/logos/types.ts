import type { ReactNode } from "react";

/**
 * The contract between the logo concepts and the studio app.
 *
 * A concept is a pair of pure functions that turn the customisation
 * parameters into vector artwork. The app owns everything around the artwork
 * (the <svg> element, the background, scaling, export), so a concept returns
 * only the contents of an <svg> and its viewBox.
 */

export type CategoryId = "A" | "B" | "C" | "D";

export const CATEGORIES: Record<CategoryId, { name: string; blurb: string }> = {
  A: {
    name: "Illustrative typography",
    blurb: "Letters carrying mechanical detail and firearm-inspired shapes.",
  },
  B: {
    name: "Futuristic wordmarks",
    blurb:
      "Custom geometric lettering: cuts, angles, negative space, ligatures.",
  },
  C: {
    name: "Minimalist tech branding",
    blurb: "Understated marks that hold up in a navigation bar or an app icon.",
  },
  D: {
    name: "Experimental typography",
    blurb: "Exploded, modular, extruded and blueprint lettering; monograms.",
  },
};

export interface LogoParams {
  /** Main ink colour (CSS colour string). */
  primary: string;
  /** Accent colour. */
  secondary: string;
  /** 0 to 1. 0.5 is the weight the concept was designed at; 0 its lightest usable weight, 1 its heaviest. */
  weight: number;
  /** -1 to 1. 0 is the designed letter spacing; -1 its tightest usable setting, 1 its widest. */
  spacing: number;
  /**
   * "horizontal": one line (symbol to the left of the word when there is one).
   * "stacked": symbol above the word when the concept has a symbol; otherwise
   * the word on two lines, GUN over SEMBLE.
   */
  layout: "horizontal" | "stacked";
  /**
   * Show the concept's symbol or illustrative detail. A concept whose idea
   * lives inside a letter (a reticle G, say) drops that detail and shows its
   * plain lettering when this is false.
   */
  showIcon: boolean;
  /** Unique prefix for any id inside <defs> (gradients, masks, clip paths). Never write an id without it. */
  uid: string;
}

/** The contents of an <svg>, with the box they are drawn in. */
export interface LogoRender {
  /** min-x, min-y, width, height. Tight to the artwork: the app adds its own padding. */
  viewBox: [number, number, number, number];
  node: ReactNode;
}

export interface LogoScores {
  recognition: number;
  originality: number;
  legibility: number;
  scalability: number;
  premium: number;
  relevance: number;
}

export const SCORE_LABELS: Record<keyof LogoScores, string> = {
  recognition: "Brand recognition",
  originality: "Originality",
  legibility: "Legibility",
  scalability: "Scalability",
  premium: "Premium appearance",
  relevance: "Relevance to software",
};

export interface LogoConcept {
  /** "A1" to "D5". */
  id: string;
  /** 1 to 20, unique across all categories (A: 1-5, B: 6-10, C: 11-15, D: 16-20). */
  number: number;
  category: CategoryId;
  /** Two or three words. */
  name: string;
  /** One or two plain sentences: the idea, and why it suits Gunsemble. */
  philosophy: string;
  /** True when there is a symbol or illustrative detail that `showIcon` switches. */
  hasIcon: boolean;
  /**
   * Settings this concept opens with, where they differ from DEFAULT_PARAMS
   * (a concept designed around a red accent, say). The app lays these over
   * the defaults before any change the owner makes.
   */
  defaults?: Partial<
    Pick<LogoParams, "primary" | "secondary" | "weight" | "spacing" | "layout">
  >;
  /** The concept the owner has already chosen for the product. The app labels it. */
  chosen?: boolean;
  /**
   * The designer's own judgement, 1 to 10. Be honest and varied: an intricate
   * illustrative concept does not score 9 for scalability.
   */
  scores: LogoScores;
  /** The whole logo. Transparent background. */
  full(p: LogoParams): LogoRender;
  /**
   * The square symbol for app icons and avatars: the concept's symbol, or its
   * G or monogram when it has none. The viewBox must be square. Must stay
   * recognisable at 32 px.
   */
  mark(p: LogoParams): LogoRender;
}

export const DEFAULT_PARAMS: LogoParams = {
  primary: "#f2f5f9",
  secondary: "#2e9bff",
  weight: 0.5,
  spacing: 0,
  layout: "horizontal",
  showIcon: true,
  uid: "g",
};
