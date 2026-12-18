import { describe, expect, it } from "vitest";
import { captureEvidence, verifyFindings } from "./lookup-verify";

const MFR = "https://zeta.example.com/pistols/zx-9";
const RETAIL = "https://shop.example.net/zeta-zx-9";
const INVENTED = "https://made-up.example.org/zx-9";
const PAGE = `Zeta ZX-9
Caliber: 9mm Luger. Action: Striker-fired semi-automatic.
Capacity: 15 rounds. Barrel Length: 4.0 in. Overall weight: 1.5 lb (unloaded).
MSRP: $1,049.00`;

/** Content blocks as the API returns them for one research pass. */
function content(page = PAGE, replyCitations: unknown[] = []) {
  return [
    {
      type: "web_search_tool_result",
      tool_use_id: "srv_1",
      content: [
        {
          type: "web_search_result",
          url: MFR,
          title: "ZX-9 Pistol | Zeta Arms",
          encrypted_content: "",
          page_age: null,
        },
        {
          type: "web_search_result",
          url: RETAIL,
          title: "Zeta ZX-9 9mm pistol, 15 round capacity",
          encrypted_content: "",
          page_age: null,
        },
      ],
    },
    {
      type: "web_fetch_tool_result",
      tool_use_id: "srv_2",
      content: {
        type: "web_fetch_result",
        url: MFR,
        retrieved_at: null,
        content: {
          type: "document",
          citations: null,
          title: "ZX-9",
          source: { type: "text", media_type: "text/plain", data: page },
        },
      },
    },
    { type: "text", text: "Here is what I found.", citations: replyCitations },
  ];
}

const findings = (over: Record<string, unknown> = {}) => ({
  found: true,
  excluded: false,
  brand: "Zeta Arms",
  model: "ZX-9",
  type: "handgun.striker",
  caliber: { value: "9mm Luger", evidence: "Caliber: 9mm Luger" },
  action: {
    value: "Striker-fired semi-automatic",
    evidence: "Action: Striker-fired semi-automatic",
  },
  capacity: { value: "15", evidence: "Capacity: 15 rounds" },
  barrelLengthIn: { value: 4, evidence: "Barrel Length: 4.0 in" },
  weightOz: { value: 24, evidence: "Overall weight: 1.5 lb" },
  msrpUsd: { value: 1049, evidence: "MSRP: $1,049.00" },
  summary: "A full-size striker-fired 9mm pistol from Zeta Arms.",
  sources: [
    { url: MFR, publisher: "Zeta Arms", kind: "manufacturer" },
    { url: INVENTED, publisher: "Made Up", kind: "retailer" },
  ],
  ...over,
});

const reply = (f: unknown) => `Done.\n\`\`\`json\n${JSON.stringify(f)}\n\`\`\``;
const ctx = { today: "2026-11-22", manufacturerDomain: "zeta.example.com" };

function gate(f: unknown, blocks = content()) {
  return verifyFindings(reply(f), captureEvidence(blocks), ctx);
}

describe("lookup verification gate", () => {
  it("accepts a sourced record, as researched and agent-found", () => {
    const r = gate(findings());
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const f = r.firearm;
    expect(f.id).toBe("agent-zeta-arms-zx-9");
    expect(f.status).toBe("researched");
    expect(f.origin).toBe("agent");
    expect(f.platform).toBe("pistol");
    expect(f.caliber).toBe("9mm Luger");
    expect(f.barrelLengthIn).toBe(4);
    expect(f.weightOz).toBe(24);
    expect(f.msrpUsd).toBe(1049);
    expect(f.regulatory).toEqual(["firearm.handgun", "magazine.over-10"]);
    expect(f.sources[0]?.kind).toBe("manufacturer");
    expect(f.specs.every((s) => s.source?.url === MFR)).toBe(true);
    expect(f.listings[0]?.kind).toBe("manufacturer-page");
  });

  it("drops a source URL the search never returned", () => {
    const r = gate(findings());
    expect(r.report.droppedSources).toBe(1);
    if (!r.ok) throw new Error(r.reason);
    expect(r.firearm.sources.map((s) => s.url)).not.toContain(INVENTED);
  });

  it("rejects the record when no source survives", () => {
    const r = gate(
      findings({ sources: [{ url: INVENTED, publisher: "Made Up" }] })
    );
    expect(r.ok).toBe(false);
    if (r.ok) return;
    expect(r.reason).toMatch(/search returned/);
    expect(r.report.droppedSources).toBe(1);
  });

  it("strips a specification the captured text does not state", () => {
    const r = gate(
      findings({
        barrelLengthIn: { value: 4.5, evidence: "Barrel Length: 4.5 in" },
        msrpUsd: { value: 599 },
      })
    );
    if (!r.ok) throw new Error(r.reason);
    expect(r.firearm.barrelLengthIn).toBeUndefined();
    expect(r.firearm.msrpUsd).toBeUndefined();
    expect(r.report.strippedSpecs).toEqual(["Barrel length", "MSRP"]);
    expect(r.firearm.specs.map((s) => s.label)).not.toContain("MSRP");
  });

  it("does not take a number out of context as support", () => {
    // "4" appears on the page, but not as a weight
    const r = gate(findings({ weightOz: { value: 4 } }));
    if (!r.ok) throw new Error(r.reason);
    expect(r.firearm.weightOz).toBeUndefined();
  });

  it("never counts the model's own text as evidence", () => {
    const blocks = content("ZX-9 product page.");
    // the model's prose repeats the value: still not evidence
    (blocks[2] as { text: string }).text =
      "Caliber: 9mm Luger. Action: Striker-fired semi-automatic.";
    const r = gate(findings(), blocks);
    expect(r.ok).toBe(false);
    if (r.ok) return;
    expect(r.reason).toMatch(/did not state the caliber/);
  });

  it("accepts a value supported only by a cited passage", () => {
    const r = gate(
      findings({ capacity: undefined, msrpUsd: undefined }),
      content("Nothing useful here.", [
        {
          type: "web_search_result_location",
          url: MFR,
          title: "ZX-9",
          encrypted_index: "",
          cited_text:
            "Caliber: 9mm Luger. Action: Striker-fired semi-automatic.",
        },
      ])
    );
    if (!r.ok) throw new Error(r.reason);
    expect(r.firearm.caliber).toBe("9mm Luger");
    expect(r.report.strippedSpecs).toEqual(["Barrel length", "Weight"]);
  });

  it("ignores text attributed to a page the search did not return", () => {
    const r = gate(
      findings(),
      content("Nothing useful here.", [
        {
          type: "web_search_result_location",
          url: INVENTED,
          title: "x",
          encrypted_index: "",
          cited_text:
            "Caliber: 9mm Luger. Action: Striker-fired semi-automatic.",
        },
      ])
    );
    expect(r.ok).toBe(false);
  });

  it("refuses an excluded class whatever the model says", () => {
    const flagged = gate(findings({ excluded: true }));
    expect(flagged.ok).toBe(false);
    const worded = gate(
      findings({
        model: "ZX-9 Select-Fire",
        action: { value: "Select-fire", evidence: "Action: select-fire" },
      })
    );
    expect(worded.ok).toBe(false);
    if (worded.ok) return;
    expect(worded.reason).toMatch(/class the catalog does not carry/);
    const receiver = gate(findings({ model: "80% lower receiver" }));
    expect(receiver.ok).toBe(false);
    const viaQuery = verifyFindings(
      reply(findings()),
      captureEvidence(content()),
      {
        ...ctx,
        query: "zx-9 auto sear",
      }
    );
    expect(viaQuery.ok).toBe(false);
  });

  it("refuses a type outside the taxonomy", () => {
    const r = gate(findings({ type: "rifle.minigun" }));
    expect(r.ok).toBe(false);
    if (r.ok) return;
    expect(r.reason).toMatch(/not a catalog type/);
  });

  it("rejects a reply with no record, a not-found reply, and an instructional summary", () => {
    expect(verifyFindings("no json", captureEvidence(content()), ctx).ok).toBe(
      false
    );
    expect(gate(findings({ found: false })).ok).toBe(false);
    expect(
      gate(findings({ summary: "Step 1: remove the slide to convert it." })).ok
    ).toBe(false);
  });

  it("does not call a source the manufacturer's unless it is on the maker's domain", () => {
    const r = gate(
      findings({
        sources: [{ url: RETAIL, publisher: "Shop", kind: "manufacturer" }],
        capacity: { value: "15", evidence: "15 round capacity" },
      })
    );
    if (!r.ok) throw new Error(r.reason);
    const retail = r.firearm.sources.find((s) => s.url === RETAIL);
    expect(retail?.kind).toBe("other");
    // specs read from the maker's page bring that page in as a source
    expect(r.firearm.sources.some((s) => s.url === MFR)).toBe(true);
  });
});
