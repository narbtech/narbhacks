/** Where a seller link goes, in plain words, for the small line under its button. */

const SEARCH_ENGINES = [
  "google.",
  "bing.com",
  "duckduckgo.com",
  "search.yahoo.com",
  "search.brave.com",
  "ecosia.org",
  "startpage.com",
];

const bare = (host: string) => host.toLowerCase().replace(/^www\./, "");

/**
 * "brownells.com" when the link opens the store's own site; "web search of
 * brownells.com" when it is a search-engine link (the store comes from the
 * `site:` filter, or from `fallbackDomain`). Null when the URL cannot be read.
 */
export function listingDestination(
  url: string,
  fallbackDomain?: string | null
): string | null {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return null;
  }
  const host = bare(u.hostname);
  if (!host) return null;
  if (!SEARCH_ENGINES.some((e) => host.includes(e))) return host;
  const q = u.searchParams.get("q") ?? u.searchParams.get("query") ?? "";
  const site = /(?:^|\s)site:([^\s/]+)/i.exec(q)?.[1];
  const domain = site ? bare(site) : fallbackDomain ? bare(fallbackDomain) : "";
  return domain ? `web search of ${domain}` : "web search";
}
