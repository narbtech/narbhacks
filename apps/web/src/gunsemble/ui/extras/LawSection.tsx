"use client";

import { useState } from "react";
import {
  assaultWeaponSummary,
  type BuildLawFacts,
  evaluateState,
  type LawItem,
  magazineSummary,
  STATE_ORDER,
} from "../../catalog/laws";
import {
  FEDERAL_RULES,
  LAW_FEATURE_LABELS,
  LAW_SOURCES,
  LAWS_CHECKED,
  type NfaRule,
  STATE_GENERAL_RULES,
  STATE_LAWS,
  type StateLaw,
} from "../../catalog/research/state-laws";
import { useExtras } from "../../state/extras";
import { useSession } from "../../state/session";
import { SectionTitle } from "../configurator/shared";
import { Disclosure, ExtrasIcon, SourceList } from "./common";

export const NFA_WORD: Record<NfaRule, string> = {
  legal: "Allowed",
  restricted: "Restricted",
  banned: "Banned",
};

/** A build's flags for one state, worst first as the rules list them. */
export function LawItems({ items }: { items: LawItem[] }) {
  return (
    <ul style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
      {items.map((it) => (
        <li key={`${it.t}|${it.d}`} className={`gsx-item ${it.level}`}>
          <span className={`gsx-lvl-${it.level}`} style={{ marginTop: "2px" }}>
            <ExtrasIcon
              kind={
                it.level === "bad"
                  ? "bad"
                  : it.level === "warn"
                    ? "warn"
                    : "info"
              }
              size={15}
            />
          </span>
          <div style={{ minWidth: 0 }}>
            <p className="gsx-v" style={{ fontWeight: 500 }}>
              {it.t}
            </p>
            {it.d ? <p className="gsx-d">{it.d}</p> : null}
            {it.src.length && it.level !== "note" ? (
              <SourceList map={LAW_SOURCES} keys={it.src} />
            ) : null}
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Every rule on file for one state. */
function StateFacts({ code, L }: { code: string; L: StateLaw }) {
  const rows: {
    k: string;
    v: string;
    d?: string | null;
    src?: string[] | null;
  }[] = [];
  const add = (
    k: string,
    v: string,
    d?: string | null,
    src?: string[] | null
  ) => rows.push({ k, v, d, src });
  add(
    "Magazines",
    magazineSummary(L),
    L.mag
      ? `${L.mag.acts}. ${L.mag.own}${L.mag.note ? ` ${L.mag.note}` : ""}`
      : "No capacity limit in state law.",
    L.mag?.src
  );
  if (L.aw) {
    const a = L.aw;
    const feats: string[] = [];
    if (a.rifle)
      feats.push(
        `Rifles: ${a.rifle.map((k) => LAW_FEATURE_LABELS[k]).join(", ")}${
          (a.test ?? 0) > 1 ? ` (any ${a.test})` : ""
        }`
      );
    if (a.pistol)
      feats.push(
        `Pistols: ${a.pistol.map((k) => LAW_FEATURE_LABELS[k]).join(", ")}${
          (a.pistolTest || 1) > 1 ? ` (any ${a.pistolTest})` : ""
        }`
      );
    if (a.shotgun)
      feats.push(
        `Shotguns: ${a.shotgun.map((k) => LAW_FEATURE_LABELS[k]).join(", ")}`
      );
    add(
      "Assault weapons and features",
      assaultWeaponSummary(code, L),
      [
        a.named,
        a.note,
        feats.length ? `Listed features. ${feats.join(". ")}.` : "",
        a.rifleOalMin
          ? `Semiautomatic rifles under ${a.rifleOalMin} in overall also count.`
          : "",
      ]
        .filter(Boolean)
        .join(" "),
      a.src
    );
  } else
    add(
      "Assault weapons and features",
      "No state ban",
      "No state assault-weapon definition or feature test."
    );
  const n = L.nfa || {};
  const word = (r: NfaRule | undefined) => (r && NFA_WORD[r]) || "Check";
  add(
    "Suppressors, short rifles and shotguns",
    `Suppressors: ${word(n.supp)} · Short-barreled rifles: ${word(n.sbr)}${
      n.sbs ? ` · Short-barreled shotguns: ${NFA_WORD[n.sbs] || n.sbs}` : ""
    }`,
    n.note || "",
    null
  );
  if (L.hg) add("Handgun roster", "Roster state", L.hg.note, L.hg.src);
  if (L.conv)
    add(
      "Glock-pattern pistol rule",
      `Status: ${L.conv.status}${L.conv.from ? ` (from ${L.conv.from})` : ""}`,
      L.conv.note,
      L.conv.src
    );
  const G = STATE_GENERAL_RULES[code];
  if (G) {
    add(
      "Carrying a handgun",
      G.c === "free" ? "Permitless carry" : "Permit needed",
      G.cd,
      G.cs || ["wikiCarry", "boiseCarry"]
    );
    add("Background checks on private sales", G.u, null, [
      "gPriv",
      "gunveraUbc",
    ]);
    add("Waiting period", G.w, null, [...(G.ws || []), "gWait"]);
    add("Permit or license to buy", G.p, null, ["gLic"]);
    add("Red flag (extreme risk) orders", G.r, null, ["umichErpo", "bpErpo"]);
  }
  const other = (L.buy || []).filter((b) => {
    if (!G) return true;
    if (
      /^\d+[- ](day|hour|business-day) waiting period/i.test(b) ||
      /^Background checks on private sales$/i.test(b)
    )
      return false;
    const lead = b.toLowerCase().split(/\s+/).slice(0, 3).join(" ");
    return !G.p.toLowerCase().includes(lead);
  });
  return (
    <div className="gsx-card">
      {rows.map((r, i) => (
        <div
          key={r.k}
          style={{
            padding: "8px 12px",
            borderTop: i ? "1px solid #1a212a" : 0,
          }}
        >
          <p className="gsx-k">{r.k}</p>
          <p className="gsx-v">{r.v}</p>
          {r.d ? <p className="gsx-d">{r.d}</p> : null}
          {r.src ? <SourceList map={LAW_SOURCES} keys={r.src} /> : null}
        </div>
      ))}
      {other.length ? (
        <div style={{ padding: "8px 12px", borderTop: "1px solid #1a212a" }}>
          <p className="gsx-k">Other buying rules</p>
          <ul style={{ listStyle: "disc", paddingLeft: "18px" }}>
            {other.map((b) => (
              <li key={b} className="gsx-d">
                {b}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      <div style={{ padding: "0 12px 8px" }}>
        <SourceList map={LAW_SOURCES} keys={L.src} />
      </div>
    </div>
  );
}

/** "State laws" in the build summary: the build checked against one state. */
export function LawSection({
  X,
  oal,
}: {
  X: BuildLawFacts;
  oal: number | null;
}) {
  const ship = useSession((s) => s.shipToState);
  const pick = useExtras((s) => s.lawState);
  const code = pick || (ship && STATE_LAWS[ship] ? ship : "");
  const [facts, setFacts] = useState(false);
  const [fed, setFed] = useState(false);
  const L = code ? STATE_LAWS[code] : null;
  const ev = L ? evaluateState(code, X, oal) : null;
  const verdict =
    ev && L
      ? ev.level === "bad"
        ? { c: "bad" as const, t: `Flags found for ${L.n}` }
        : ev.level === "warn"
          ? { c: "warn" as const, t: `Check these before buying in ${L.n}` }
          : {
              c: "ok" as const,
              t: `No state-law flags found for this build in ${L.n}`,
            }
      : null;
  const buildItems = ev ? ev.items.filter((i) => i.level !== "note") : [];
  return (
    <section aria-label="State laws">
      <SectionTitle>State laws</SectionTitle>
      <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
        <select
          className="gsx-sel"
          aria-label="State to check"
          value={code}
          onChange={(e) =>
            useExtras.getState().setLawState(e.target.value || null)
          }
        >
          <option value="">Choose a state</option>
          {STATE_ORDER.map((k) => (
            <option key={k} value={k}>
              {STATE_LAWS[k].n}
            </option>
          ))}
        </select>
        <button
          type="button"
          className="gsx-btn"
          style={{ whiteSpace: "nowrap" }}
          onClick={() => useExtras.getState().open("states")}
        >
          All states
        </button>
      </div>
      {verdict && L ? (
        <div style={{ marginTop: "10px" }}>
          <p
            className={`gsx-lvl-${verdict.c}`}
            style={{
              display: "flex",
              gap: "6px",
              alignItems: "center",
              fontWeight: 600,
              fontSize: "13.5px",
            }}
          >
            <ExtrasIcon kind={verdict.c} size={16} />
            {verdict.t}
          </p>
          {buildItems.length ? (
            <div style={{ marginTop: "8px" }}>
              <LawItems items={buildItems} />
            </div>
          ) : (
            <p className="gsx-d" style={{ marginTop: "4px" }}>
              Nothing on this build matched a state rule on file. Laws also
              cover who can buy and how, listed below.
            </p>
          )}
          {X.notes.length ? (
            <ul style={{ marginTop: "6px" }}>
              {X.notes.map((n) => (
                <li key={n} className="gsx-d">
                  {n}
                </li>
              ))}
            </ul>
          ) : null}
          <Disclosure
            open={facts}
            onToggle={() => setFacts(!facts)}
            style={{ marginTop: "6px" }}
          >
            {facts ? `Hide ${L.n} law summary` : `Every ${L.n} rule on file`}
          </Disclosure>
          {facts ? <StateFacts code={code} L={L} /> : null}
        </div>
      ) : (
        <p className="gsx-d" style={{ marginTop: "8px" }}>
          Pick a state to check magazine limits, banned features, suppressor and
          short-barrel rules, rosters, carry rules, background checks, waiting
          periods and red flag laws for this build.
        </p>
      )}
      <Disclosure
        open={fed}
        onToggle={() => setFed(!fed)}
        style={{ marginTop: "4px" }}
      >
        Federal rules that apply everywhere
      </Disclosure>
      {fed ? (
        <div className="gsx-card" style={{ padding: "4px 0" }}>
          {FEDERAL_RULES.points.map((p) => (
            <div key={p.t} style={{ padding: "6px 12px" }}>
              <p className="gsx-v" style={{ fontWeight: 500 }}>
                {p.t}
              </p>
              <p className="gsx-d">{p.d}</p>
              <SourceList map={LAW_SOURCES} keys={p.src} />
            </div>
          ))}
        </div>
      ) : null}
      <p className="gsx-d" style={{ marginTop: "8px", fontSize: "11px" }}>
        {`Checked against the sources listed on ${new Date(
          `${LAWS_CHECKED}T12:00:00Z`
        ).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        })}. Courts block and reinstate these laws often, and local rules can add more. This is a guide, not legal advice; the dealer who transfers the firearm makes the final call.`}
      </p>
    </section>
  );
}
