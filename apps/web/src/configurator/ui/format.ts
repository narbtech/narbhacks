const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export const money = (n: number) => usd.format(n);

/** Name used across the UI. Change it here to rebrand the configurator. */
export const SITE_NAME = "Armory Bench";
