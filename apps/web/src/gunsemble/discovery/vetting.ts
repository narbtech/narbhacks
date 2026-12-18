/**
 * Listing vetting against the retailer registry.
 *
 * Stored listings are always returned, labelled with what we know about the
 * seller. Links we generate ourselves (site searches) are only ever built for
 * retailers that passed vetting and have a known domain.
 */
import { retailers as catalogRetailers } from "../catalog";
import type { Listing, Retailer, VettedListing } from "../contracts";

export type Sells = Retailer["sells"][number];

const today = () => new Date().toISOString().slice(0, 10);

function lookup(registry: readonly Retailer[]) {
  const byId = new Map(registry.map((r) => [r.id, r]));
  return (id: string) => byId.get(id);
}

function noteFor(listing: Listing, retailer: Retailer): string {
  const vetted = retailer.vetting.status === "vetted";
  if (
    retailer.type === "manufacturer" ||
    listing.kind === "manufacturer-page"
  ) {
    return vetted
      ? `Manufacturer's own page. Seller checks passed on ${retailer.vetting.vettedAt}.`
      : "Manufacturer's own product page. Seller checks have not been run.";
  }
  if (!vetted) {
    return "This seller is in our registry but has not passed vetting.";
  }
  const passed = retailer.vetting.checks.filter((c) => c.pass).map((c) => c.id);
  return `Vetted ${retailer.vetting.vettedAt}${passed.length ? `: ${passed.join(", ")}` : ""}.`;
}

export function vetListing(
  listing: Listing,
  registry: readonly Retailer[] = catalogRetailers
): VettedListing {
  const retailer = lookup(registry)(listing.retailerId);
  if (!retailer) {
    return {
      ...listing,
      retailerName: listing.retailerId,
      vetted: false,
      vettingNote:
        "This seller is not in our retailer registry, so it has not been checked.",
    };
  }
  return {
    ...listing,
    retailerName: retailer.name,
    vetted: retailer.vetting.status === "vetted",
    vettingNote: noteFor(listing, retailer),
  };
}

/** A site search link for a vetted retailer, or null when we may not build one. */
export function searchListingFor(
  retailer: Retailer,
  query: string,
  checkedAt: string = today()
): Listing | null {
  const q = query.trim();
  if (!q || retailer.vetting.status !== "vetted" || !retailer.domain.trim()) {
    return null;
  }
  const url = retailer.searchUrl?.includes("{q}")
    ? retailer.searchUrl.replace("{q}", encodeURIComponent(q))
    : `https://www.google.com/search?q=${encodeURIComponent(`site:${retailer.domain} ${q}`)}`;
  if (!url.startsWith("https://")) return null;
  return {
    retailerId: retailer.id,
    kind: "search",
    url,
    title: `Search ${retailer.name} for this item`,
    foundBy: "orchestrator",
    checkedAt,
  };
}

export interface ListingsForInput {
  /** Listings already on file (stored research, or found by a specialist). */
  listings: readonly Listing[];
  /** Brand and name, used for search links. */
  query: string;
  /** Kind of item, to pick the retailers that sell it. */
  sells: Sells;
  retailers?: readonly Retailer[];
  checkedAt?: string;
}

/**
 * Stored listings first (vetted before unvetted, one per URL), then search
 * links for vetted retailers that sell this kind of item and have no stored
 * listing yet.
 */
export function listingsFor({
  listings,
  query,
  sells,
  retailers = catalogRetailers,
  checkedAt,
}: ListingsForInput): VettedListing[] {
  const seenUrl = new Set<string>();
  const stored: VettedListing[] = [];
  for (const l of listings) {
    if (seenUrl.has(l.url)) continue;
    seenUrl.add(l.url);
    stored.push(vetListing(l, retailers));
  }
  // stable: keeps research order within each group
  stored.sort((a, b) => Number(b.vetted) - Number(a.vetted));

  const covered = new Set(stored.map((l) => l.retailerId));
  const searches: VettedListing[] = [];
  for (const r of retailers) {
    if (covered.has(r.id) || !r.sells.includes(sells)) continue;
    const link = searchListingFor(r, query, checkedAt);
    if (!link || seenUrl.has(link.url)) continue;
    covered.add(r.id);
    seenUrl.add(link.url);
    searches.push(vetListing(link, retailers));
  }
  // a link into the store's own site before a web search limited to its domain
  searches.sort(
    (a, b) => Number(onOwnSite(b, retailers)) - Number(onOwnSite(a, retailers))
  );
  return [...stored, ...searches];
}

/** The link opens on the seller's own site, not on a search engine. */
export function onOwnSite(
  l: Pick<VettedListing, "url" | "retailerId">,
  retailers: readonly Retailer[] = catalogRetailers
): boolean {
  const domain = retailers.find((r) => r.id === l.retailerId)?.domain;
  if (!domain) return false;
  try {
    const host = new URL(l.url).hostname.toLowerCase();
    return host === domain || host.endsWith(`.${domain}`);
  } catch {
    return false;
  }
}

/** Merge listing sets, keeping the first of each URL and dropping a search link when a stored listing for that retailer exists. */
export function mergeListings(
  ...sets: readonly (readonly VettedListing[])[]
): VettedListing[] {
  const all = sets.flat();
  const stored = new Set(
    all.filter((l) => l.kind !== "search").map((l) => l.retailerId)
  );
  const seen = new Set<string>();
  const searched = new Set<string>();
  const out: VettedListing[] = [];
  for (const l of all) {
    if (seen.has(l.url)) continue;
    if (l.kind === "search") {
      if (stored.has(l.retailerId) || searched.has(l.retailerId)) continue;
      searched.add(l.retailerId);
    }
    seen.add(l.url);
    out.push(l);
  }
  return out;
}
