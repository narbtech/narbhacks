import { beforeAll, describe, expect, it } from "vitest";
import { firearms, getFirearm } from "../catalog";
import { verdictForProduct } from "../compat/verdicts";
import type { Firearm } from "../contracts";
import type { LookupResult } from "../discovery/lookup";
import { loadPlatform } from "../platforms";
import { baseBuild } from "../state/share";
import type { AssistantContext } from "./engine";
import {
  asksBudget,
  type BotTurn,
  type Card,
  type FinderContext,
  lookupTurn,
  type Message,
  nextTurn,
  openingTurn,
  SHOW_AT_MOST,
  withoutPrice,
} from "./finder";

const home: FinderContext = { screen: "home" };

/** Plays a conversation: every input is sent in turn, with the history so far. */
async function chat(inputs: string[], ctx: FinderContext = home) {
  const history: Message[] = [
    { from: "bot", text: "What are you looking for?", turn: openingTurn(ctx) },
  ];
  const turns: BotTurn[] = [];
  for (const text of inputs) {
    const t = await nextTurn(history, { text }, ctx);
    history.push(
      { from: "user", text },
      { from: "bot", text: t.text, turn: t }
    );
    turns.push(t);
  }
  return { turns, last: turns[turns.length - 1] as BotTurn, history };
}

const titles = (t: BotTurn) => t.cards.map((c) => c.title);
const labels = (t: BotTurn) => t.replies.map((r) => r.label);
const firearmCards = (t: BotTurn) =>
  t.cards.filter(
    (c): c is Extract<Card, { kind: "firearm" }> => c.kind === "firearm"
  );

const listed = firearms.filter((f) => f.status === "listed");

describe("opening", () => {
  it("asks what the person is looking for and offers quick replies", () => {
    const t = openingTurn(home);
    expect(t.text).toBe("What are you looking for?");
    expect(t.replies.length).toBeGreaterThanOrEqual(3);
  });
});

describe("specific requests do not interrogate", () => {
  it("opens the closest match for a full model name in one turn", async () => {
    const { last } = await chat(["glock 19 gen 5 mos"]);
    expect(last.state.asking).toBeUndefined();
    expect(titles(last)[0]).toMatch(/Glock/);
    expect(titles(last)[0]).toMatch(/19/);
    expect(last.cards[0]?.kind).toBe("firearm");
  });

  it("shows the model line and its variants for a line name", async () => {
    const { last } = await chat(["benelli m4"]);
    expect(last.cards.some((c) => c.kind === "family")).toBe(true);
    expect(last.state.asking).toBeUndefined();
  });

  it("treats a lone maker as a broad request and narrows", async () => {
    const { last } = await chat(["ruger"]);
    expect(last.state.asking).toBeDefined();
    expect(last.state.filter?.maker).toBe("Ruger");
  });
});

describe("broad requests narrow one question at a time", () => {
  it("asks for the kind of pistol first", async () => {
    const { last } = await chat(["a pistol"]);
    expect(last.state.asking).toBe("type");
    expect(last.cards).toHaveLength(0);
    expect(labels(last)).toContain("Striker-fired pistols");
    expect(labels(last)).not.toContain("Revolvers");
  });

  it("asks only one question per turn", async () => {
    const { turns } = await chat(["a pistol", "Striker-fired pistols"]);
    for (const t of turns) expect(t.state.asking).toBeDefined();
    expect(turns[1]?.state.asking).toBe("caliber");
    expect(turns[1]?.text.match(/\?/g)?.length).toBe(1);
  });

  it("asks for the kind of shotgun, notes that purpose cannot be filtered", async () => {
    const { last } = await chat(["a shotgun for home"]);
    expect(last.state.asking).toBe("type");
    expect(last.notices.join(" ")).toMatch(/purpose/);
    expect(labels(last).join(" ")).toMatch(/Pump-action/);
  });

  it("asks for the kind when only a caliber is given", async () => {
    const { last } = await chat(["something in 9mm"]);
    expect(last.state.asking).toBe("class");
    expect(labels(last)).toContain("Handguns");
    expect(last.state.filter?.calibers).toContain("9mm Luger");
  });

  it("walks type, caliber, maker and ends with cards", async () => {
    const { turns, last } = await chat([
      "a pistol",
      "Striker-fired pistols",
      "9mm Luger",
      "Glock",
    ]);
    expect(turns.map((t) => t.state.asking)).toEqual([
      "type",
      "caliber",
      "maker",
      undefined,
    ]);
    expect(last.cards.length).toBeGreaterThan(0);
    expect(last.cards.length).toBeLessThanOrEqual(SHOW_AT_MOST);
    expect(titles(last).every((t) => /Glock/.test(t))).toBe(true);
  });

  it("shows results as soon as a dozen or fewer lines are left", async () => {
    const { turns } = await chat([
      "a shotgun",
      "Pump-action shotguns",
      "12 gauge",
    ]);
    const done = turns.find((t) => t.cards.length > 0);
    expect(done).toBeDefined();
    expect(done?.cards.length).toBeLessThanOrEqual(SHOW_AT_MOST);
  });

  it("offers barrel length as a size question where the catalog has it", async () => {
    const { turns } = await chat(["revolver", "any", "any"]);
    expect(turns[2]?.state.asking).toBe("size");
    expect(labels(turns[2] as BotTurn).join(" ")).toMatch(/Barrel/);
  });

  it('"any" skips a question instead of repeating it', async () => {
    const { turns } = await chat(["revolver", "any"]);
    expect(turns[0]?.state.asking).toBe("caliber");
    expect(turns[1]?.state.asking).not.toBe("caliber");
  });

  it("leaves models with no caliber out of a caliber filter and says why", async () => {
    const { turns } = await chat(["a pistol", "any"]);
    expect(turns[1]?.state.asking).toBe("caliber");
    expect(turns[1]?.text).toMatch(/on file by name only/);
  });
});

describe("switching topic mid-flow", () => {
  it("starts over when another kind of firearm is named", async () => {
    const { last } = await chat(["a pistol", "rifle"]);
    expect(last.state.filter?.cls).toBe("rifles");
    expect(last.state.filter?.exclude).toBeUndefined();
  });

  it("starts a name search when a model is typed while a question is open", async () => {
    const { last } = await chat(["a pistol", "benelli m4"]);
    expect(titles(last).join(" ")).toMatch(/Benelli M4/);
    expect(last.state.asking).toBeUndefined();
  });

  it("start over returns to the opening question", async () => {
    const t = await nextTurn(
      [],
      { text: "", command: { kind: "restart" } },
      home
    );
    expect(t.text).toBe("What are you looking for?");
  });
});

describe("nothing found", () => {
  it("says so for nonsense and offers kinds to pick from", async () => {
    const { last } = await chat(["zzzz"]);
    expect(last.text).toMatch(/found nothing/);
    expect(last.cards).toHaveLength(0);
    expect(last.replies.length).toBeGreaterThan(0);
    expect(last.actions).toHaveLength(0);
  });

  it("offers the lookup agent for something that looks like a firearm", async () => {
    const { last } = await chat(["zorbex quantum 9000"]);
    expect(last.actions[0]?.kind).toBe("lookup");
  });

  it("reports an unavailable lookup honestly and shows the closest matches", () => {
    const result: LookupResult = {
      status: "unavailable",
      mode: "demo",
      query: "zorbex quantum 9000",
      alternatives: [],
      steps: [],
      message:
        "Live lookup is not available in this build, so only the stored catalog was searched.",
    };
    const t = lookupTurn(result);
    expect(t.text).toMatch(/not available/);
    expect(t.text).toMatch(/Nothing was researched/);
    expect(t.cards).toHaveLength(0);
  });
});

describe("listed firearms", () => {
  const sample =
    listed.find((f) => f.brand === "Glock") ?? (listed[0] as Firearm);

  it("are labelled Not yet researched and carry no specifications", async () => {
    const { last } = await chat([`${sample.brand} ${sample.model}`]);
    const card = firearmCards(last).find((c) => c.id === sample.id);
    expect(card).toBeDefined();
    expect(card?.researched).toBe(false);
    expect(card?.subtitle).toMatch(/Not yet researched/);
    expect(last.notices.join(" ")).toMatch(/not yet researched/i);
  });

  it("never show a caliber, capacity or price for a listed firearm", async () => {
    const queries = listed.slice(0, 25).map((f) => `${f.brand} ${f.model}`);
    for (const q of queries) {
      const { last } = await chat([q]);
      for (const c of firearmCards(last)) {
        const f = getFirearm(c.id);
        if (f?.status !== "listed") continue;
        expect(c.subtitle).toMatch(/Not yet researched/);
        expect(c.subtitle).not.toMatch(/\d(mm|\s?gauge|ga)\b|\.\d{2,3}\b|\$/i);
        expect(JSON.stringify(c)).not.toMatch(/capacity|msrp|weight/i);
      }
    }
  });

  it("explains the difference between researched and listed", async () => {
    const { last } = await chat([
      "what is the difference between researched and listed",
    ]);
    expect(last.text).toMatch(/by name only/);
    expect(last.text).toMatch(/no specifications/);
  });
});

describe("help about the site", () => {
  it("answers how to zoom without searching the catalog", async () => {
    const { last } = await chat(["how do I zoom?"]);
    expect(last.text).toMatch(/zoom/);
    expect(last.cards).toHaveLength(0);
  });

  it("explains the three fit states", async () => {
    const { last } = await chat(["what does unverified mean"]);
    expect(last.text).toMatch(/Documented fit/);
    expect(last.text).toMatch(/Fit not verified/);
    expect(last.text).toMatch(/Does not fit/);
  });

  it("says the 3D models are illustrative", async () => {
    const { last } = await chat(["are the models accurate?"]);
    expect(last.text).toMatch(/illustrative/);
  });

  it("explains sample prices", async () => {
    const { last } = await chat(["are the prices real?"]);
    expect(last.text).toMatch(/sample/);
    expect(last.text).toMatch(/MSRP/);
  });
});

describe("questions about fit with nothing open", () => {
  it("asks for a firearm first instead of claiming a fit", async () => {
    const { last } = await chat(["what fits this?"]);
    expect(last.text).toMatch(/Open a firearm/);
    expect(last.cards).toHaveLength(0);
  });

  it("does not claim a fit for a named firearm either", async () => {
    const { last } = await chat(["does a red dot fit the glock 19"]);
    expect(last.text).toMatch(/ask again|Open a firearm/);
    expect(JSON.stringify(last.cards)).not.toMatch(/CONFIRMED/);
  });
});

describe("parts", () => {
  it("asks which firearm a part is for when none is open", async () => {
    const { last } = await chat(["an optic for this"]);
    expect(last.state.part).toBe("optic");
    expect(last.state.asking).toBe("model");
    expect(last.cards).toHaveLength(0);
  });

  it("asks which model of a named maker", async () => {
    const { last } = await chat(["an optic for my Glock"]);
    expect(last.text).toMatch(/Which Glock/);
    expect(labels(last).join(" ")).toMatch(/Glock 19/);
  });

  it("answers the follow-up with parts checked against that firearm", async () => {
    const { last } = await chat(["an optic for my Glock", "Glock 19"]);
    const parts = last.cards.filter(
      (c): c is Extract<Card, { kind: "part" }> => c.kind === "part"
    );
    expect(parts.length).toBeGreaterThan(0);
    for (const p of parts) {
      expect(p.fit).toBeDefined();
      expect(p.platform).toBe("pistol");
      expect(["CONFIRMED", "UNVERIFIED", "INCOMPATIBLE"]).toContain(
        p.fit?.state
      );
      expect(p.price.kind === "msrp" || p.price.kind === "sample").toBe(true);
    }
    expect(last.cards[0]?.kind).toBe("firearm");
  });

  it("names the kind of firearm a part is for when no firearm is chosen", async () => {
    const { last } = await chat(["an optic for this", "Any"]);
    const parts = last.cards.filter(
      (c): c is Extract<Card, { kind: "part" }> => c.kind === "part"
    );
    expect(parts.length).toBeGreaterThan(0);
    for (const p of parts) {
      expect(p.fit).toBeUndefined();
      expect(p.forKind.length).toBeGreaterThan(0);
    }
    expect(last.notices.join(" ")).toMatch(/one kind of firearm/);
  });
});

describe("a price in a request", () => {
  it("is not taken for a model number when no firearm is open", async () => {
    const { last } = await chat(["a red dot under $400"]);
    expect(titles(last).join(" ")).not.toMatch(/M400/);
    expect(last.text).not.toMatch(/M400/);
  });

  it("is taken out of the request, and a size is left in", () => {
    expect(withoutPrice("a red dot under $400")).toBe("a red dot");
    expect(withoutPrice("lights below 1,000 for my glock")).toBe(
      "lights for my glock"
    );
    expect(withoutPrice("glock 19 $600 or less")).toBe("glock 19");
    expect(withoutPrice("my budget is 400 for an optic")).toBe("for an optic");
    expect(withoutPrice("a pistol with a barrel under 4 in")).toBe(
      "a pistol with a barrel under 4 in"
    );
  });
});

describe("with a firearm open", () => {
  let ctx: FinderContext;
  let g19: Firearm;
  beforeAll(async () => {
    g19 = firearms.find(
      (f) =>
        f.platform === "pistol" &&
        f.brand === "Glock" &&
        f.status === "researched"
    ) as Firearm;
    const def = await loadPlatform("pistol");
    const build = baseBuild(def, g19.id);
    const assistant: AssistantContext = {
      platform: def,
      build,
      firearm: g19,
      savedBuilds: [],
      hiddenProductIds: [],
      verdictFor: (slotId, product) => {
        const slot = def.slots.find((s) => s.id === slotId);
        if (!slot) throw new Error("no slot");
        return verdictForProduct(def, build, slot, product);
      },
    };
    ctx = { screen: "configurator", firearm: g19, assistant: () => assistant };
  });

  it('answers "an optic for this" with parts that carry the engine verdict', async () => {
    const { last } = await chat(["an optic for this"], ctx);
    const parts = last.cards.filter(
      (c): c is Extract<Card, { kind: "part" }> => c.kind === "part"
    );
    expect(parts.length).toBeGreaterThan(0);
    for (const p of parts) {
      expect(p.platform).toBe("pistol");
      expect(p.fit).toBeDefined();
      expect(p.onOpenFirearm).toBe(true);
    }
  });

  it("sends a fit question to the catalog assistant", async () => {
    const { last } = await chat(
      ["which accessories are documented as compatible?"],
      ctx
    );
    expect(last.text.length).toBeGreaterThan(0);
    expect(last.state.asking).toBeUndefined();
  });

  it("answers a price ceiling with parts at or under it, by the price shown", async () => {
    // the chat offers this question itself, so it has to lead somewhere
    const { last } = await chat(["Which accessories are under $300?"], ctx);
    expect(last.text).toMatch(/at or under \$300/);
    const parts = last.cards.filter(
      (c): c is Extract<Card, { kind: "part" }> => c.kind === "part"
    );
    expect(parts.length).toBeGreaterThan(0);
    for (const p of parts) expect(p.price.amount).toBeLessThanOrEqual(300);
  });

  it("reads a dollar ceiling as a budget, not as a model number", async () => {
    const { last } = await chat(["a red dot under $400"], ctx);
    expect(titles(last).join(" ")).not.toMatch(/M400/);
    const parts = last.cards.filter(
      (c): c is Extract<Card, { kind: "part" }> => c.kind === "part"
    );
    expect(parts.length).toBeGreaterThan(0);
    for (const p of parts) expect(p.price.amount).toBeLessThanOrEqual(400);
  });

  it("does not read a size as a price ceiling", () => {
    expect(asksBudget("which accessories are under $300?")).toBe(true);
    expect(asksBudget("lights below 1,000")).toBe(true);
    expect(asksBudget("my budget is 400")).toBe(true);
    expect(asksBudget("a pistol with a barrel under 4 in")).toBe(false);
    expect(asksBudget("under 4.5 inches")).toBe(false);
    expect(asksBudget("less than 30 oz")).toBe(false);
    expect(asksBudget("an optic for this")).toBe(false);
  });

  it("still finds a firearm by name", async () => {
    const { last } = await chat(["benelli m4"], ctx);
    expect(titles(last).join(" ")).toMatch(/Benelli M4/);
  });

  it("opening replies mention this firearm", () => {
    expect(
      openingTurn(ctx)
        .replies.map((r) => r.label)
        .join(" ")
    ).toMatch(/this/);
  });
});

describe("variants", () => {
  it("lists the variants of a model line from a card command", async () => {
    const f = firearms.find(
      (x) => x.family === "Glock 19" && x.status === "researched"
    ) as Firearm;
    const t = await nextTurn(
      [],
      { text: "", command: { kind: "variants", firearmId: f.id } },
      home
    );
    expect(t.cards.length).toBeGreaterThan(1);
    expect(t.cards.every((c) => c.kind === "firearm")).toBe(true);
  });
});

describe("hidden entries", () => {
  it("never offers a firearm the retailer has hidden", async () => {
    const f = firearms.find(
      (x) => x.family === "Benelli M4" && x.status === "researched"
    ) as Firearm;
    const { last } = await chat(["benelli m4 tactical"], {
      screen: "home",
      hiddenFirearmIds: [f.id],
    });
    expect(firearmCards(last).some((c) => c.id === f.id)).toBe(false);
  });
});
