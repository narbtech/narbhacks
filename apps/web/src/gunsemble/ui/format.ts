const whole = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});
const cents = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/**
 * Dollars as they are on file: a maker's $15.95 stays $15.95 and is not
 * rounded to $16; a whole-dollar figure shows no cents.
 */
export const money = (n: number) =>
  Math.abs(n - Math.round(n)) < 0.005 ? whole.format(n) : cents.format(n);

/** A stand-in of zero is no price at all, not a free part. */
export const noPrice = (p: { amount: number; kind: "msrp" | "sample" }) =>
  p.kind === "sample" && p.amount === 0;

/** Product name and tagline used across the UI. */
export const SITE_NAME = "Gunsemble";
export const TAGLINE = "Build It. See It. Own It.";
