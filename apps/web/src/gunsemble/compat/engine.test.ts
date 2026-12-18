import { describe, expect, it } from "vitest";
import type { Firearm, InterfaceClaim, SourceRef } from "../contracts";
import type { SlotDef } from "../types";
import {
  type CompatSubject,
  type CompatTarget,
  evaluate,
  familiesOf,
  subjectFor,
  targetFor,
} from "./engine";

const src = (publisher: string, path = "product"): SourceRef => ({
  url: `https://example.com/${publisher}/${path}`,
  publisher,
  kind: "manufacturer",
  retrievedAt: "2026-11-22",
});
const claim = (
  standard: InterfaceClaim["standard"],
  publisher?: string
): InterfaceClaim => ({
  standard,
  source: publisher ? src(publisher) : null,
});

const optic = (over: Partial<CompatSubject> = {}): CompatSubject => ({
  id: "dot",
  name: "Example dot",
  requires: [claim("picatinny", "optic-maker")],
  fitments: [],
  ...over,
});
const rail = (over: Partial<CompatTarget> = {}): CompatTarget => ({
  platform: "ar15",
  slotId: "optic",
  slotLabel: "Optic",
  offers: [claim("picatinny", "rifle-maker")],
  families: ["ar15", "example-rifle"],
  ...over,
});

const firearm: Firearm = {
  id: "glock-19-gen5-mos",
  status: "researched",
  origin: "catalog",
  brand: "Glock",
  model: "G19 Gen5 MOS",
  type: "handgun.striker",
  platform: "pistol",
  caliber: "9mm Luger",
  action: "Striker-fired semi-automatic",
  summary: "Test record.",
  loadout: {},
  finishes: {},
  interfaces: { muzzle: [claim("thread.1/2x28", "glock")] },
  regulatory: ["firearm.handgun"],
  specs: [],
  sources: [src("glock", "g19")],
  listings: [],
  lastVerified: "2026-11-22",
};

describe("evaluate", () => {
  it("confirms when both sides document the same interface with sources", () => {
    const v = evaluate(optic(), rail());
    expect(v.state).toBe("CONFIRMED");
    expect(v.evidence.map((e) => e.publisher).sort()).toEqual([
      "optic-maker",
      "rifle-maker",
    ]);
  });

  it("stays unverified when the product side has no source", () => {
    const v = evaluate(optic({ requires: [claim("picatinny")] }), rail());
    expect(v.state).toBe("UNVERIFIED");
    expect(v.reasons[0].text).toContain("the product");
  });

  it("stays unverified when the firearm side has no source", () => {
    const v = evaluate(optic(), rail({ offers: [claim("picatinny")] }));
    expect(v.state).toBe("UNVERIFIED");
    expect(v.reasons[0].text).toContain("the firearm");
  });

  it("stays unverified when nothing is documented at all", () => {
    expect(evaluate(optic({ requires: [] }), rail()).state).toBe("UNVERIFIED");
    expect(evaluate(optic(), rail({ offers: [] })).state).toBe("UNVERIFIED");
  });

  it("does not call a footprint mismatch incompatible, since plates exist", () => {
    const v = evaluate(
      optic({ requires: [claim("footprint.rmr", "optic-maker")] }),
      rail({ offers: [claim("footprint.mos", "pistol-maker")] })
    );
    expect(v.state).toBe("UNVERIFIED");
    expect(v.reasons[0].code).toBe("interface.mismatch");
  });

  it("calls two different sourced muzzle threads incompatible", () => {
    const v = evaluate(
      optic({ requires: [claim("thread.5/8x24", "brake-maker")] }),
      rail({
        slotId: "muzzle",
        slotLabel: "Muzzle device",
        offers: [claim("thread.1/2x28", "rifle-maker")],
      })
    );
    expect(v.state).toBe("INCOMPATIBLE");
    expect(v.evidence).toHaveLength(2);
  });

  it("needs sources on both sides before declaring a thread conflict", () => {
    const v = evaluate(
      optic({ requires: [claim("thread.5/8x24")] }),
      rail({ offers: [claim("thread.1/2x28", "rifle-maker")] })
    );
    expect(v.state).toBe("UNVERIFIED");
  });

  it("lets an explicit manufacturer statement confirm the fit", () => {
    const v = evaluate(
      optic({
        requires: [],
        fitments: [
          {
            target: "example-rifle",
            state: "confirmed",
            statement: "Listed for this rifle.",
            source: src("maker"),
          },
        ],
      }),
      rail({ offers: [] })
    );
    expect(v.state).toBe("CONFIRMED");
    expect(v.reasons[0].code).toBe("fitment.confirmed");
  });

  it("lets an explicit incompatibility beat a matching interface", () => {
    const v = evaluate(
      optic({
        fitments: [
          {
            target: "example-rifle",
            state: "incompatible",
            statement: "Maker says it does not fit.",
            source: src("maker"),
          },
        ],
      }),
      rail()
    );
    expect(v.state).toBe("INCOMPATIBLE");
  });

  it("ignores statements made about some other firearm", () => {
    const v = evaluate(
      optic({
        requires: [],
        fitments: [
          {
            target: "other-rifle",
            state: "confirmed",
            statement: "Fits another rifle.",
            source: src("maker"),
          },
        ],
      }),
      rail()
    );
    expect(v.state).toBe("UNVERIFIED");
  });

  it("treats the build's own dimensional rule as incompatible", () => {
    const v = evaluate(optic(), rail(), 'Too long for a 10.5" barrel');
    expect(v.state).toBe("INCOMPATIBLE");
    expect(v.reasons[0].code).toBe("rule.blocked");
  });

  it("confirms ammunition only on an exact cartridge match", () => {
    const ammo = (caliber: string): CompatSubject => ({
      id: "a",
      name: "Load",
      requires: [],
      fitments: [],
      caliber,
    });
    const t = rail({
      platform: "pistol",
      slotId: "ammo",
      slotLabel: "Ammunition",
      offers: [],
      families: [],
      firearm,
    });
    expect(evaluate(ammo("9mm Luger"), t).state).toBe("CONFIRMED");
    expect(evaluate(ammo(".45 ACP"), t).state).toBe("UNVERIFIED");
    expect(
      evaluate(ammo("9mm Luger"), { ...t, firearm: undefined }).state
    ).toBe("UNVERIFIED");
  });

  it("never returns CONFIRMED without evidence", () => {
    const subjects = [
      optic(),
      optic({ requires: [] }),
      optic({ requires: [claim("mlok")] }),
    ];
    const targets = [
      rail(),
      rail({ offers: [] }),
      rail({ offers: [claim("picatinny")] }),
    ];
    for (const s of subjects) {
      for (const t of targets) {
        const v = evaluate(s, t);
        if (v.state === "CONFIRMED")
          expect(v.evidence.length).toBeGreaterThan(0);
      }
    }
  });
});

describe("subjects and targets from catalog records", () => {
  const slot: SlotDef = {
    id: "muzzle",
    label: "Muzzle device",
    section: "Core parts",
    options: [],
    defaultId: null,
    optional: true,
    offers: ["thread.1/2x28"],
  };

  it("prefers a sourced claim over the platform's bare one", () => {
    const t = targetFor("pistol", slot, firearm);
    expect(t.offers).toHaveLength(1);
    expect(t.offers[0].source?.publisher).toBe("glock");
  });

  it("marks platform-only claims as unsourced", () => {
    const t = targetFor("pistol", slot);
    expect(t.offers[0].source).toBeNull();
    const s = subjectFor({
      id: "x",
      brand: "B",
      name: "N",
      price: 1,
      blurb: "",
      requires: ["thread.1/2x28"],
    });
    expect(evaluate(s, t).state).toBe("UNVERIFIED");
  });

  it("answers to pattern families only where parts really interchange", () => {
    expect(familiesOf("pistol", firearm)).toContain("glock.g19");
    expect(familiesOf("pistol")).toEqual([]);
    expect(familiesOf("ar15")).toEqual(["ar15"]);
    expect(
      familiesOf("pistol", { ...firearm, id: "sig-sauer-p320-m18" })
    ).not.toContain("glock.g19");
  });
});
