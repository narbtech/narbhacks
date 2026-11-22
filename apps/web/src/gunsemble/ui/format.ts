const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export const money = (n: number) => usd.format(n);

/** Product name and tagline used across the UI. */
export const SITE_NAME = "Gunsemble";
export const TAGLINE = "Build It. See It. Own It.";
