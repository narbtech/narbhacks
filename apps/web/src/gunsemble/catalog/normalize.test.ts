import { describe, expect, it } from "vitest";
import { canonicalBrand, canonicalCaliber, normalizeRecord } from "./normalize";

describe("catalog spelling", () => {
  it("gives one name per maker", () => {
    expect(canonicalBrand("CZ-USA")).toBe("CZ");
    expect(canonicalBrand("KelTec")).toBe("Kel-Tec");
    expect(canonicalBrand(" Savage ")).toBe("Savage Arms");
    expect(canonicalBrand("Glock")).toBe("Glock");
  });
  it("gives one name per cartridge", () => {
    expect(canonicalCaliber("12 Gauge")).toBe("12 gauge");
    expect(canonicalCaliber("9mm")).toBe("9mm Luger");
    expect(canonicalCaliber(".45 Auto")).toBe(".45 ACP");
    expect(canonicalCaliber("6.8 Western")).toBe("6.8 Western");
  });
  it("changes spelling only", () => {
    const row = { id: "x", brand: "Steyr Arms", caliber: "", model: "AUG" };
    expect(normalizeRecord(row)).toEqual({ ...row, brand: "Steyr" });
  });
});
