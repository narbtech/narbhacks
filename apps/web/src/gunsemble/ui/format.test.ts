import { describe, expect, it } from "vitest";
import { money } from "./format";

describe("money", () => {
  it("keeps the cents a maker lists and shows none on a whole-dollar figure", () => {
    expect(money(15.95)).toBe("$15.95");
    expect(money(2399.99)).toBe("$2,399.99");
    expect(money(399)).toBe("$399");
    expect(money(1329)).toBe("$1,329");
    expect(money(24.5)).toBe("$24.50");
    expect(money(0)).toBe("$0");
  });
});
