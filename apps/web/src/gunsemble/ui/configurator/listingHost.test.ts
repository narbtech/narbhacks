import { describe, expect, it } from "vitest";
import { listingDestination } from "./listingHost";

describe("listingDestination", () => {
  it("names the store's own site", () => {
    expect(listingDestination("https://www.brownells.com/s?q=x")).toBe(
      "brownells.com"
    );
    expect(listingDestination("https://shop.example.com/a")).toBe(
      "shop.example.com"
    );
  });
  it("calls a search-engine link a web search of the store", () => {
    const u = `https://www.google.com/search?q=${encodeURIComponent("site:alpha.example.com A & B")}`;
    expect(listingDestination(u)).toBe("web search of alpha.example.com");
  });
  it("falls back to the retailer's domain, then to a bare web search", () => {
    expect(
      listingDestination("https://www.bing.com/search?q=x", "www.a.com")
    ).toBe("web search of a.com");
    expect(listingDestination("https://duckduckgo.com/?q=x")).toBe(
      "web search"
    );
  });
  it("returns null for something that is not a URL", () => {
    expect(listingDestination("not a url")).toBeNull();
  });
});
