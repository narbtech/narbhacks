import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  boughtKey,
  firearmKey,
  partKey,
  readBought,
  useBought,
} from "./bought";
import { useProfile } from "./profile";
import {
  type KeyValueStorage,
  localStorageAdapter,
  setStorage,
} from "./storage";

function memoryStorage(): KeyValueStorage & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    get: (k) => data.get(k) ?? null,
    set: (k, v) => {
      data.set(k, v);
      return true;
    },
    remove: (k) => void data.delete(k),
    available: () => true,
  };
}

const mk = () => {
  const p = useProfile.getState().create({ name: "Sam" });
  if (!p) throw new Error("profile not created");
  return p;
};

let mem: ReturnType<typeof memoryStorage>;
beforeEach(() => {
  mem = memoryStorage();
  setStorage(mem);
  useProfile.setState({ hydrated: false });
  useProfile.getState().reload();
  useBought.getState().reload();
});
afterEach(() => setStorage(localStorageAdapter));

describe("bought", () => {
  it("keys parts by product id and firearms as firearm:<id>", () => {
    expect(partKey("magpul-moe-grip")).toBe("magpul-moe-grip");
    expect(firearmKey("ar15-x")).toBe("firearm:ar15-x");
  });

  it("toggles on and off and keeps the guest's set on the device", () => {
    useBought.getState().toggle("p1");
    useBought.getState().toggle(firearmKey("f1"));
    expect(useBought.getState().has("p1")).toBe(true);
    expect(readBought(null)).toEqual(["p1", "firearm:f1"]);
    useBought.getState().toggle("p1");
    expect(useBought.getState().has("p1")).toBe(false);
    expect(readBought(null)).toEqual(["firearm:f1"]);
  });

  it("survives a reload of the store", () => {
    useBought.getState().toggle("p1");
    useBought.setState({ keys: [] });
    useBought.getState().reload();
    expect(useBought.getState().keys).toEqual(["p1"]);
  });

  it("keeps a set per profile and swaps it when the profile changes", () => {
    useBought.getState().toggle("guest-part");
    const sam = mk();
    expect(useBought.getState().keys).toEqual([]);
    useBought.getState().toggle("sam-part");
    expect(readBought(sam.id)).toEqual(["sam-part"]);
    expect(readBought(null)).toEqual(["guest-part"]);
    useProfile.getState().signOut();
    expect(useBought.getState().keys).toEqual(["guest-part"]);
  });

  it("drops a deleted profile's set and ignores bad stored data", () => {
    const sam = mk();
    useBought.getState().toggle("x");
    expect(mem.data.has(boughtKey(sam.id))).toBe(true);
    useProfile.getState().remove(sam.id);
    expect(mem.data.has(boughtKey(sam.id))).toBe(false);
    mem.data.set(boughtKey(null), '[1,"a","a",null,""]');
    expect(readBought(null)).toEqual(["a"]);
    mem.data.set(boughtKey(null), "not json");
    expect(readBought(null)).toEqual([]);
  });
});
