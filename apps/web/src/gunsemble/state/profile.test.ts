import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("./store", () => ({
  useStore: {
    getState: () => ({
      code: () => "ar15;test-code",
      build: { firearmId: "glock-19-gen5" },
      openCode: async () => true,
    }),
  },
}));

import { countBuilds, filterBuilds, useLibrary } from "./library";
import { selectActive, selectMemory, useProfile } from "./profile";
import {
  buildsKey,
  type KeyValueStorage,
  localStorageAdapter,
  PROFILES_KEY,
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

let mem: ReturnType<typeof memoryStorage>;

const fresh = () => {
  useProfile.setState({ hydrated: false });
  useProfile.getState().reload();
};
const profiles = () => useProfile.getState().profiles;
const names = () => profiles().map((p) => p.name);
const savedNames = () => useLibrary.getState().builds.map((b) => b.name);

beforeEach(() => {
  mem = memoryStorage();
  setStorage(mem);
  fresh();
});
afterEach(() => {
  setStorage(localStorageAdapter);
  vi.unstubAllGlobals();
});

describe("profiles", () => {
  it("starts as a guest and creates, renames and switches profiles", () => {
    expect(useProfile.getState().activeId).toBeNull();
    const sam = useProfile
      .getState()
      .create({ name: "  Sam  ", color: "#22c3b0" });
    const alex = useProfile
      .getState()
      .create({ name: "Alex", homeState: "TX" });
    expect(sam?.name).toBe("Sam");
    expect(useProfile.getState().activeId).toBe(alex?.id);
    expect(alex?.homeState).toBe("TX");
    useProfile.getState().switchTo(sam?.id ?? "");
    expect(selectActive(useProfile.getState())?.name).toBe("Sam");
    useProfile
      .getState()
      .update(sam?.id ?? "", { name: "Samantha", prefs: { view: "detailed" } });
    expect(names()).toEqual(["Samantha", "Alex"]);
    expect(selectActive(useProfile.getState())?.prefs.view).toBe("detailed");
    useProfile.getState().signOut();
    expect(useProfile.getState().activeId).toBeNull();
  });

  it("rejects empty names, bad colours fall back, bad states are refused", () => {
    expect(useProfile.getState().create({ name: "   " })).toBeNull();
    const p = useProfile
      .getState()
      .create({ name: "Kim", color: "red", homeState: "ZZ" });
    expect(p?.color).toBe("#2e9bff");
    expect(p?.homeState).toBeNull();
  });

  it("remembers the active profile after a reload", () => {
    const p = useProfile.getState().create({ name: "Sam" });
    useProfile.setState({ profiles: [], activeId: null });
    fresh();
    expect(useProfile.getState().activeId).toBe(p?.id);
    expect(names()).toEqual(["Sam"]);
  });

  it("keeps favourites and the last 12 recent firearms per profile", () => {
    const a = useProfile.getState().create({ name: "A" });
    useProfile.getState().toggleFavouriteFirearm("f1");
    useProfile.getState().toggleFavouriteMaker("Glock");
    for (let i = 0; i < 15; i++) useProfile.getState().noteRecent(`f${i}`);
    useProfile.getState().noteRecent("f14");
    const mine = selectMemory(useProfile.getState());
    expect(mine.recent).toHaveLength(12);
    expect(mine.recent[0]).toBe("f14");
    const b = useProfile.getState().create({ name: "B" });
    expect(selectMemory(useProfile.getState()).favouriteFirearms).toEqual([]);
    useProfile.getState().switchTo(a?.id ?? "");
    expect(selectMemory(useProfile.getState()).favouriteMakers).toEqual([
      "Glock",
    ]);
    useProfile.getState().toggleFavouriteFirearm("f1");
    expect(selectMemory(useProfile.getState()).favouriteFirearms).toEqual([]);
    expect(b).not.toBeNull();
  });
});

describe("saved builds are scoped to the profile", () => {
  it("keeps the existing library as the guest set without loss", () => {
    const old = [
      {
        id: "old1",
        name: "Old build",
        code: "c",
        firearmId: null,
        createdAt: "2026-01-01T00:00:00.000Z",
        updatedAt: "2026-01-01T00:00:00.000Z",
      },
    ];
    mem.set("gunsemble:library", JSON.stringify(old));
    fresh();
    expect(savedNames()).toEqual(["Old build"]);
    expect(buildsKey(null)).toBe("gunsemble:library");
  });

  it("shows each profile only its own builds", () => {
    useLibrary.getState().save("Guest one");
    const a = useProfile.getState().create({ name: "A" });
    expect(savedNames()).toEqual([]);
    useLibrary.getState().save("A one");
    const b = useProfile.getState().create({ name: "B" });
    useLibrary.getState().save("B one");
    expect(savedNames()).toEqual(["B one"]);
    useProfile.getState().switchTo(a?.id ?? "");
    expect(savedNames()).toEqual(["A one"]);
    useProfile.getState().signOut();
    expect(savedNames()).toEqual(["Guest one"]);
    expect(b).not.toBeNull();
  });

  it("adopts the guest's builds and favourites when asked, and only then", () => {
    useLibrary.getState().save("Guest one");
    useLibrary.getState().save("Guest two");
    useProfile.getState().toggleFavouriteFirearm("f1");
    useProfile.getState().create({ name: "Keeper", adoptGuest: true });
    expect(savedNames().sort()).toEqual(["Guest one", "Guest two"]);
    expect(selectMemory(useProfile.getState()).favouriteFirearms).toEqual([
      "f1",
    ]);
    useProfile.getState().signOut();
    expect(savedNames()).toEqual([]);

    useLibrary.getState().save("Later guest");
    useProfile.getState().create({ name: "Other" });
    expect(savedNames()).toEqual([]);
    useProfile.getState().signOut();
    expect(savedNames()).toEqual(["Later guest"]);
  });

  it("deleting a profile deletes only its builds", () => {
    useLibrary.getState().save("Guest one");
    const a = useProfile.getState().create({ name: "A" });
    useLibrary.getState().save("A one");
    const b = useProfile.getState().create({ name: "B" });
    useLibrary.getState().save("B one");
    useProfile.getState().remove(b?.id ?? "");
    expect(useProfile.getState().activeId).toBeNull();
    expect(savedNames()).toEqual(["Guest one"]);
    expect(mem.data.has(buildsKey(b?.id ?? ""))).toBe(false);
    useProfile.getState().switchTo(a?.id ?? "");
    expect(savedNames()).toEqual(["A one"]);
  });

  it("rename, duplicate and remove still work on the active set", () => {
    useProfile.getState().create({ name: "A" });
    const s = useLibrary.getState().save("One");
    useLibrary.getState().rename(s?.id ?? "", "Renamed");
    useLibrary.getState().duplicate(s?.id ?? "");
    expect(savedNames()).toEqual(["Renamed copy", "Renamed"]);
    useLibrary.getState().remove(s?.id ?? "");
    expect(savedNames()).toEqual(["Renamed copy"]);
  });
});

describe("export and import", () => {
  it("round-trips a profile with its builds", () => {
    const p = useProfile.getState().create({ name: "Sam", homeState: "OH" });
    useProfile.getState().toggleFavouriteMaker("Ruger");
    useLibrary.getState().save("Range gun");
    useLibrary.getState().save("Carry gun");
    const text = JSON.stringify(useProfile.getState().exportData());
    useProfile.getState().remove(p?.id ?? "");
    expect(profiles()).toHaveLength(0);

    const result = useProfile.getState().importData(text);
    expect(result).toMatchObject({ ok: true, name: "Sam", builds: 2 });
    expect(selectActive(useProfile.getState())?.homeState).toBe("OH");
    expect(selectMemory(useProfile.getState()).favouriteMakers).toEqual([
      "Ruger",
    ]);
    expect(savedNames().sort()).toEqual(["Carry gun", "Range gun"]);
  });

  it("imports as a new profile when the same one is already here", () => {
    useProfile.getState().create({ name: "Sam" });
    useLibrary.getState().save("One");
    const text = JSON.stringify(useProfile.getState().exportData());
    const r = useProfile.getState().importData(text);
    expect(r.ok).toBe(true);
    expect(profiles()).toHaveLength(2);
    expect(new Set(profiles().map((p) => p.id)).size).toBe(2);
    expect(savedNames()).toEqual(["One"]);
  });

  it("merges a guest export into the current set without duplicates", () => {
    useLibrary.getState().save("G1");
    const text = JSON.stringify(useProfile.getState().exportData());
    const r = useProfile.getState().importData(text);
    expect(r).toMatchObject({ ok: true, builds: 0 });
    expect(savedNames()).toEqual(["G1"]);
  });

  it("refuses files that are not exports and drops bad builds inside good ones", () => {
    expect(useProfile.getState().importData("nope").ok).toBe(false);
    expect(useProfile.getState().importData(JSON.stringify({ a: 1 })).ok).toBe(
      false
    );
    useProfile.getState().create({ name: "Sam" });
    useLibrary.getState().save("Good");
    const file = useProfile.getState().exportData();
    const broken = { ...file, builds: [...file.builds, { id: 3 }] };
    useProfile.getState().remove(file.profile?.id ?? "");
    const r = useProfile.getState().importData(JSON.stringify(broken));
    expect(r).toMatchObject({ ok: true, builds: 1 });
  });
});

describe("bad or missing storage", () => {
  it("ignores corrupted profile data", () => {
    mem.set(PROFILES_KEY, "{not json");
    fresh();
    expect(profiles()).toEqual([]);
    mem.set(PROFILES_KEY, JSON.stringify({ version: 2 }));
    fresh();
    expect(profiles()).toEqual([]);
    expect(useProfile.getState().activeId).toBeNull();
  });

  it("drops only the profiles that do not parse and clears an unknown active id", () => {
    const good = {
      id: "p1",
      name: "Good",
      color: "#2e9bff",
      homeState: null,
      prefs: { view: "simple", units: "imperial", replayTutorial: false },
      createdAt: "2026-01-01T00:00:00.000Z",
      lastSeenAt: "2026-01-01T00:00:00.000Z",
      favouriteFirearms: [],
      favouriteMakers: [],
      recent: [],
    };
    mem.set(
      PROFILES_KEY,
      JSON.stringify({
        version: 1,
        activeId: "gone",
        profiles: [
          good,
          { id: "p2" },
          "junk",
          { ...good, id: "p3", prefs: 7, color: "x" },
        ],
        guest: {},
      })
    );
    fresh();
    expect(profiles().map((p) => p.id)).toEqual(["p1", "p3"]);
    expect(profiles()[1]?.color).toBe("#2e9bff");
    expect(useProfile.getState().activeId).toBeNull();
  });

  it("drops corrupted saved builds per entry", () => {
    mem.set(
      "gunsemble:library",
      JSON.stringify([
        { nope: 1 },
        {
          id: "b",
          name: "Fine",
          code: "c",
          firearmId: null,
          createdAt: "x",
          updatedAt: "x",
        },
      ])
    );
    fresh();
    expect(savedNames()).toEqual(["Fine"]);
    mem.set("gunsemble:library", "garbage");
    fresh();
    expect(savedNames()).toEqual([]);
  });

  it("works for the visit and says so when storage cannot be written", () => {
    mem.set = () => false;
    mem.available = () => false;
    fresh();
    expect(useProfile.getState().storageOk).toBe(false);
    const p = useProfile.getState().create({ name: "Sam", adoptGuest: true });
    expect(p).not.toBeNull();
    useLibrary.getState().save("Still here");
    expect(savedNames()).toEqual(["Still here"]);
  });

  it("does not lose guest builds when the copy to the profile fails", () => {
    useLibrary.getState().save("Guest one");
    const realSet = mem.set;
    mem.set = (k, v) =>
      k.startsWith("gunsemble:library:") ? false : realSet(k, v);
    useProfile.getState().create({ name: "Sam", adoptGuest: true });
    useProfile.getState().signOut();
    expect(savedNames()).toEqual(["Guest one"]);
  });

  it("survives a localStorage that throws or does not exist", () => {
    setStorage(localStorageAdapter);
    vi.stubGlobal("window", {
      get localStorage(): never {
        throw new Error("blocked");
      },
    });
    fresh();
    expect(useProfile.getState().storageOk).toBe(false);
    expect(useProfile.getState().create({ name: "Sam" })).not.toBeNull();
    vi.unstubAllGlobals();
    fresh();
    expect(useProfile.getState().storageOk).toBe(false);
  });
});

describe("dream builds and owned builds", () => {
  const lib = () => useLibrary.getState();
  const names = (filter: "all" | "dream" | "owned") =>
    filterBuilds(lib().builds, filter).map((b) => b.name);

  it("saves with the status chosen, and with none when none is given", () => {
    lib().save("Range day", undefined, "dream");
    lib().save("Truck gun", undefined, "owned");
    lib().save("Unsorted");
    expect(names("all")).toEqual(["Unsorted", "Truck gun", "Range day"]);
    expect(names("dream")).toEqual(["Range day"]);
    expect(names("owned")).toEqual(["Truck gun"]);
    expect(countBuilds(lib().builds)).toEqual({ all: 3, dream: 1, owned: 1 });
  });

  it("lets any number of builds be dream builds, and changes or clears one", () => {
    const a = lib().save("One", undefined, "dream");
    const b = lib().save("Two", undefined, "dream");
    expect(names("dream")).toEqual(["Two", "One"]);
    lib().setStatus(a?.id ?? "", "owned");
    expect(names("dream")).toEqual(["Two"]);
    expect(names("owned")).toEqual(["One"]);
    lib().setStatus(b?.id ?? "", null);
    expect(names("dream")).toEqual([]);
    expect(lib().builds.find((x) => x.id === b?.id)).not.toHaveProperty(
      "status"
    );
  });

  it("is kept in storage, carried by a copy, and belongs to its profile", () => {
    const b = lib().save("Dream", undefined, "dream");
    const stored = JSON.parse(mem.data.get(buildsKey(null)) ?? "[]");
    expect(stored[0].status).toBe("dream");
    fresh();
    expect(names("dream")).toEqual(["Dream"]);
    lib().duplicate(b?.id ?? "");
    expect(names("dream")).toEqual(["Dream copy", "Dream"]);

    useProfile.getState().create({ name: "Sam" });
    expect(names("dream")).toEqual([]);
    useProfile.getState().signOut();
    expect(names("dream").length).toBe(2);
  });

  it("reads a build pinned by the earlier single dream build as a dream build", () => {
    const now = new Date().toISOString();
    mem.data.set(
      buildsKey(null),
      JSON.stringify([
        {
          id: "b1",
          name: "Old pin",
          code: "ar15;x",
          firearmId: null,
          createdAt: now,
          updatedAt: now,
          dream: true,
        },
      ])
    );
    fresh();
    expect(names("dream")).toEqual(["Old pin"]);
  });
});
