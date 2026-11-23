import { describe, expect, it } from "vitest";
import { partTitle } from "./title";

describe("part title", () => {
  it("puts the maker in front of a bare name", () => {
    expect(partTitle({ brand: "Holosun", name: "HS510C" })).toBe(
      "Holosun HS510C"
    );
  });

  it("does not say the maker twice", () => {
    expect(partTitle({ brand: "Magpul", name: "Magpul PMAG 30 Gen M3" })).toBe(
      "Magpul PMAG 30 Gen M3"
    );
    expect(partTitle({ brand: "Factory", name: "Factory compact frame" })).toBe(
      "Factory compact frame"
    );
    // the catalog spells some makers in more than one case
    expect(
      partTitle({ brand: "Proof Research", name: 'PROOF Research 16" barrel' })
    ).toBe('PROOF Research 16" barrel');
  });

  it("only drops the maker when it is a whole word at the start", () => {
    expect(partTitle({ brand: "MDT", name: "MDTX chassis" })).toBe(
      "MDT MDTX chassis"
    );
    expect(
      partTitle({ brand: "Ruger", name: "10/22 Ruger-pattern stock" })
    ).toBe("Ruger 10/22 Ruger-pattern stock");
  });

  it("copes with a missing maker", () => {
    expect(partTitle({ brand: "", name: "Sling" })).toBe("Sling");
  });
});
