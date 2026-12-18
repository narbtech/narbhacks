/**
 * One spelling per maker and per cartridge.
 *
 * Records come from several researchers and, later, from retailer feeds, and
 * each writes names its own way ("CZ-USA" and "CZ", "12 Gauge" and
 * "12 gauge"). Browsing by maker and matching ammunition to a firearm both
 * depend on exact strings, so every record is passed through here at load.
 * Nothing is added or inferred: only the spelling changes.
 */

const BRANDS: Record<string, string> = {
  "cz-usa": "CZ",
  "ceska zbrojovka": "CZ",
  savage: "Savage Arms",
  keltec: "Kel-Tec",
  "kel tec": "Kel-Tec",
  "steyr arms": "Steyr",
  "diamondback firearms": "Diamondback",
  bcm: "Bravo Company",
  "bravo company manufacturing": "Bravo Company",
  "h&k": "Heckler & Koch",
  hk: "Heckler & Koch",
  "sig sauer": "SIG Sauer",
  sig: "SIG Sauer",
  "s&w": "Smith & Wesson",
  "smith and wesson": "Smith & Wesson",
  "fn america": "FN",
  "fn herstal": "FN",
  psa: "Palmetto State Armory",
  "mossberg maverick": "Maverick",
  "zastava arms usa": "Zastava Arms",
  zastava: "Zastava Arms",
  "iwi us": "IWI",
  "ruger firearms": "Ruger",
  "sturm, ruger & co.": "Ruger",
  "springfield armory, inc.": "Springfield Armory",
  armalite: "ArmaLite",
  "pof usa": "POF-USA",
  "knights armament": "Knight's Armament",
  "rock island": "Rock Island Armory",
  "magnum research inc.": "Magnum Research",
};

const CALIBERS: Record<string, string> = {
  "9mm": "9mm Luger",
  "9x19mm": "9mm Luger",
  "9x19": "9mm Luger",
  "9mm parabellum": "9mm Luger",
  "9mm nato": "9mm Luger",
  "12 ga": "12 gauge",
  "12ga": "12 gauge",
  "20 ga": "20 gauge",
  "20ga": "20 gauge",
  "28 ga": "28 gauge",
  ".410": ".410 bore",
  ".410 bore": ".410 bore",
  "410 bore": ".410 bore",
  "5.56 nato": "5.56x45mm NATO",
  "5.56x45mm": "5.56x45mm NATO",
  "5.56mm nato": "5.56x45mm NATO",
  "5.56": "5.56x45mm NATO",
  ".223 rem": ".223 Remington",
  ".223": ".223 Remington",
  ".308 win": ".308 Winchester",
  ".308": ".308 Winchester",
  "7.62 nato": "7.62x51mm NATO",
  "7.62x51mm": "7.62x51mm NATO",
  "7.62x39": "7.62x39mm",
  ".45 auto": ".45 ACP",
  ".45acp": ".45 ACP",
  ".380 auto": ".380 ACP",
  ".40 smith & wesson": ".40 S&W",
  "10mm": "10mm Auto",
  ".22 long rifle": ".22 LR",
  ".22lr": ".22 LR",
  ".22 magnum": ".22 WMR",
  ".22 wmr": ".22 WMR",
  ".357 mag": ".357 Magnum",
  ".44 mag": ".44 Magnum",
  ".44 rem mag": ".44 Magnum",
  ".45 long colt": ".45 Colt",
  ".45-70": ".45-70 Government",
  ".45-70 govt": ".45-70 Government",
  ".300 blackout": ".300 AAC Blackout",
  ".300 blk": ".300 AAC Blackout",
  "300 blk": ".300 AAC Blackout",
  "6.5 cm": "6.5 Creedmoor",
  ".30-30": ".30-30 Winchester",
  ".30-30 win": ".30-30 Winchester",
  ".300 win mag": ".300 Winchester Magnum",
  ".50 ae": ".50 Action Express",
};

const key = (s: string) => s.trim().toLowerCase().replace(/\s+/g, " ");

/** The catalog's one spelling of a maker's name. Unknown names pass through trimmed. */
export function canonicalBrand(brand: string): string {
  return BRANDS[key(brand)] ?? brand.trim();
}

/** The catalog's one spelling of a cartridge. Unknown names pass through trimmed. */
export function canonicalCaliber(caliber: string): string {
  const k = key(caliber);
  if (CALIBERS[k]) return CALIBERS[k];
  // gauges are written lower-case: "12 gauge"
  const gauge = /^(\d{2}) gauge$/.exec(k);
  if (gauge) return `${gauge[1]} gauge`;
  return caliber.trim();
}

/** Apply both to a raw record before it is validated. */
export function normalizeRecord<T>(row: T): T {
  if (!row || typeof row !== "object") return row;
  const r = row as { brand?: unknown; caliber?: unknown };
  const out: Record<string, unknown> = { ...(row as Record<string, unknown>) };
  if (typeof r.brand === "string") out.brand = canonicalBrand(r.brand);
  if (typeof r.caliber === "string" && r.caliber)
    out.caliber = canonicalCaliber(r.caliber);
  return out as T;
}
