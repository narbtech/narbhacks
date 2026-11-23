/**
 * A part's display name: the maker, then the name, without saying the
 * maker twice. Many catalog names already begin with the maker
 * ("Magpul PMAG 30", "Factory compact frame").
 */
export function partTitle(p: { brand: string; name: string }): string {
  const brand = p.brand.trim();
  const name = p.name.trim();
  if (!brand) return name;
  const b = brand.toLowerCase();
  const n = name.toLowerCase();
  return n === b || n.startsWith(`${b} `) ? name : `${brand} ${name}`;
}
