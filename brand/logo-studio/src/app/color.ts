/** Small colour helpers: parsing, WCAG luminance and contrast, ink picking. */

export function parseHex(c: string): [number, number, number] | null {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(c.trim());
  if (!m) return null;
  let h = m[1];
  if (h.length === 3)
    h = h
      .split("")
      .map((x) => x + x)
      .join("");
  const n = Number.parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function isHex(c: string) {
  return parseHex(c) !== null;
}

export function normHex(c: string): string {
  const rgb = parseHex(c);
  if (!rgb) return c;
  return `#${rgb.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

export function luminance(c: string): number {
  const rgb = parseHex(c);
  if (!rgb) return 0;
  const [r, g, b] = rgb.map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string): number {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

export const INK_DARK = "#14171d";
export const INK_LIGHT = "#f4f6f9";

export function isLight(c: string) {
  return luminance(c) > 0.4;
}

/** The ink to print on a surface: the owner's colour when it reads, else a neutral that does. */
export function inkOn(surface: string, wanted: string, min = 2.6): string {
  if (contrast(wanted, surface) >= min) return wanted;
  return contrast(INK_DARK, surface) >= contrast(INK_LIGHT, surface)
    ? INK_DARK
    : INK_LIGHT;
}

/** The accent on a surface: kept when visible, otherwise falls back to the ink. */
export function accentOn(surface: string, wanted: string, ink: string): string {
  return contrast(wanted, surface) >= 1.6 ? wanted : ink;
}
