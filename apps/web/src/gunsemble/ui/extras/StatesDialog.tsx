"use client";

import { useEffect, useMemo } from "react";
import {
  assaultWeaponSummary,
  buildFeatures,
  evaluateState,
  magazineSummary,
  STATE_ORDER,
} from "../../catalog/laws";
import {
  GENERAL_LAW_SOURCES,
  LAW_SOURCES,
  LAWS_CHECKED,
  type NfaRule,
  STATE_GENERAL_RULES,
  STATE_LAWS,
} from "../../catalog/research/state-laws";
import { buildWeight } from "../../catalog/weights";
import { balancePoint } from "../../scene/balance";
import { useExtras } from "../../state/extras";
import { useSession } from "../../state/session";
import { useStore } from "../../state/store";
import { ExtrasIcon, SourceList } from "./common";
import { NFA_WORD } from "./LawSection";

const HEADINGS = [
  "State",
  "Magazine limit",
  "Assault weapons",
  "Suppressors",
  "Short-barreled rifles",
  "Carry",
  "Private-sale checks",
  "Waiting period",
  "Red flag law",
  "Glock-pattern rule",
  "This build",
];

const nfaLevel = (r: NfaRule | undefined) =>
  r === "banned" ? "bad" : r === "restricted" ? "warn" : "ok";

/** "Private-sale checks" column: the rule shortened to a few words. */
function privateSales(u: string) {
  if (/^Not required/.test(u)) return "No";
  const x = u
    .replace(/^Required (for|on) /, "")
    .replace(/ \(.*$/, "")
    .replace(/;.*$/, "")
    .replace(/^sales of /, "");
  return x.charAt(0).toUpperCase() + x.slice(1);
}

function redFlag(r: string) {
  return /^Yes/.test(r)
    ? "Yes"
    : /^Banned/.test(r)
      ? "Banned"
      : /^None\./.test(r)
        ? "No (local ones barred)"
        : "No";
}

/** All 50 states and DC side by side, each checked against the current build. */
export function StatesDialog() {
  const def = useStore((x) => x.def);
  const build = useStore((x) => x.build);
  const assembly = useStore((x) => x.assembly);
  const ship = useSession((s) => s.shipToState);
  const pick = useExtras((x) => x.lawState);
  const X = useMemo(() => {
    try {
      return def && build ? buildFeatures(def, build) : null;
    } catch {
      return null;
    }
  }, [def, build]);
  const oal = useMemo(() => {
    try {
      const w = def && build ? buildWeight(def, build) : null;
      const b =
        w && def && build ? balancePoint(def, build, assembly, w) : null;
      return b ? b.oal : null;
    } catch {
      return null;
    }
  }, [def, build, assembly]);
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      if (e.key === "Escape") useExtras.getState().close();
    };
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  }, []);
  const cur = pick || ship;
  const nfa = (n: NfaRule | undefined) => (n ? NFA_WORD[n] || n : "—");
  const choose = (k: string) => {
    useExtras.getState().setLawState(k);
    useExtras.getState().close();
  };
  return (
    <div
      className="gsx-modal"
      role="dialog"
      aria-modal="true"
      aria-label="All states"
    >
      <div className="gsx-dlg">
        <div className="gsx-hd">
          <h2>State laws: all 50 states and DC</h2>
          <button
            type="button"
            className="gsx-btn ghost"
            aria-label="Close"
            onClick={() => useExtras.getState().close()}
          >
            <ExtrasIcon kind="x" size={18} />
          </button>
        </div>
        <p
          className="gsx-d"
          style={{ padding: "8px 14px", borderBottom: "1px solid #1a212a" }}
        >
          {`The last column checks your current build. Choose a row to open that state's full summary. Checked ${LAWS_CHECKED}; a guide, not legal advice.`}
        </p>
        <div className="gsx-body">
          <table className="gsx-tbl">
            <thead>
              <tr>
                {HEADINGS.map((h) => (
                  <th key={h} scope="col">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {STATE_ORDER.map((k) => {
                const L = STATE_LAWS[k];
                const G = STATE_GENERAL_RULES[k];
                const ev = X ? evaluateState(k, X, oal) : null;
                const n = L.nfa || {};
                return (
                  <tr
                    key={k}
                    className={`click${k === cur ? " cur" : ""}`}
                    tabIndex={0}
                    onClick={() => choose(k)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") choose(k);
                    }}
                  >
                    <td style={{ fontWeight: 500, whiteSpace: "nowrap" }}>
                      {L.n}
                    </td>
                    <td>{magazineSummary(L)}</td>
                    <td>{assaultWeaponSummary(k, L)}</td>
                    <td className={`gsx-lvl-${nfaLevel(n.supp)}`}>
                      {nfa(n.supp)}
                    </td>
                    <td className={`gsx-lvl-${nfaLevel(n.sbr)}`}>
                      {nfa(n.sbr)}
                    </td>
                    <td>
                      {G ? (G.c === "free" ? "Permitless" : "Permit") : "—"}
                    </td>
                    <td>{G ? privateSales(G.u) : "—"}</td>
                    <td>
                      {G
                        ? G.w.replace(/\. .*$/, "").replace(/ \(.*$/, "")
                        : "—"}
                    </td>
                    <td>{G ? redFlag(G.r) : "—"}</td>
                    <td>{L.conv ? L.conv.status : "—"}</td>
                    <td
                      className={`gsx-lvl-${ev ? ev.level : "info"}`}
                      style={{ whiteSpace: "nowrap" }}
                    >
                      {ev
                        ? ev.level === "bad"
                          ? "Flags"
                          : ev.level === "warn"
                            ? "Check"
                            : "No flags"
                        : "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div style={{ padding: "8px 14px", borderTop: "1px solid #1a212a" }}>
          <SourceList
            map={LAW_SOURCES}
            keys={["gLcm", "gAw", "rcSupp", "rcSbr", ...GENERAL_LAW_SOURCES]}
          />
        </div>
      </div>
    </div>
  );
}
