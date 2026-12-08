"use client";

import { useState } from "react";
import type { BuildWeight } from "../../catalog/weights";
import type { BalancePoint } from "../../scene/balance";
import { SectionTitle } from "../configurator/shared";
import { Disclosure, fmtKg, fmtOz, fmtSigned } from "./common";

/** "Weight and balance" in the build summary. */
export function WeightSection({
  wt,
  bal,
}: {
  wt: BuildWeight;
  bal: BalancePoint | null;
}) {
  const [open, setOpen] = useState(false);
  const rows = wt.rows.filter((r) => r.opt).sort((a, b) => b.oz - a.oz);
  const removed = wt.rows.filter((r) => !r.opt);
  const max = rows.length ? rows[0].oz : 1;
  const changed = wt.rows.filter((r) => !r.isStock).length;
  const fa = wt.fa;
  return (
    <section aria-label="Weight and balance">
      <SectionTitle>Weight and balance</SectionTitle>
      <div className="gsx-card" style={{ padding: "12px" }}>
        <div
          style={{
            display: "flex",
            alignItems: "baseline",
            justifyContent: "space-between",
            gap: "10px",
            flexWrap: "wrap",
          }}
        >
          <p className="gsx-k">Build weight, unloaded</p>
          <p style={{ whiteSpace: "nowrap" }}>
            <span
              className="gsx-num"
              style={{
                fontSize: "22px",
                fontWeight: 600,
                color: "var(--gs-accent,#2e9bff)",
              }}
            >
              {fmtOz(wt.total)}
            </span>
            <span className="gsx-d gsx-num" style={{ marginLeft: "6px" }}>
              {fmtKg(wt.total)}
            </span>
          </p>
        </div>
        <p className="gsx-d" style={{ marginTop: "4px" }}>
          {wt.basis === "factory" && fa
            ? `${fa.brand} lists the ${fa.model} at ${fmtOz(wt.factoryOz)} (the listing may or may not include an empty magazine). ${
                changed
                  ? `Your ${changed} change${changed > 1 ? "s" : ""} ${
                      wt.delta >= 0 ? "add " : "take off "
                    }${fmtOz(Math.abs(wt.delta))}.`
                  : "This is the factory build."
              }`
            : "No factory weight on file for this build, so this adds up the parts plus a base for the receiver and small parts."}
        </p>
        {wt.loaded ? (
          <p className="gsx-d" style={{ marginTop: "8px" }}>
            {`Loaded with ${wt.rounds} rounds: about `}
            <span className="gsx-num" style={{ color: "#e6ebf2" }}>
              {fmtOz(wt.loaded)}
            </span>
            {` (${wt.cart} oz a cartridge${wt.cal ? `, ${wt.cal}` : ""}).`}
          </p>
        ) : null}
        {bal ? <BalanceLine bal={bal} /> : null}
        <p className="gsx-d" style={{ marginTop: "8px" }}>
          For shipping, the box or case adds weight on top of this. Firearms and
          frames ship to a licensed dealer.
        </p>
      </div>
      <Disclosure
        open={open}
        onToggle={() => setOpen(!open)}
        style={{ marginTop: "6px" }}
      >
        {open ? "Hide part weights" : `Weight of each part (${rows.length})`}
      </Disclosure>
      {open ? (
        <div className="gsx-card" style={{ marginTop: "6px" }}>
          {rows.map((r) => (
            <div className="gsx-row" key={r.slot.id}>
              <div style={{ minWidth: 0, flex: 1 }}>
                <div
                  style={{
                    display: "flex",
                    gap: "6px",
                    alignItems: "center",
                    flexWrap: "wrap",
                  }}
                >
                  <span className="gsx-k">{r.slot.label}</span>
                  {r.isStock ? (
                    r.standIn ? (
                      <span
                        className="gsx-tag s"
                        title="The catalog has no model of this maker's own part, so a similar part is shown in its place."
                      >
                        Factory (stand-in)
                      </span>
                    ) : (
                      <span className="gsx-tag f">Factory</span>
                    )
                  ) : (
                    <span className="gsx-tag a">
                      {r.stockOpt ? "Aftermarket" : "Added"}
                    </span>
                  )}
                </div>
                <p
                  className="gsx-v"
                  style={{ overflow: "hidden", textOverflow: "ellipsis" }}
                >
                  {(r.opt?.brand ? `${r.opt.brand} ` : "") +
                    (r.opt?.name ?? "")}
                </p>
                <div className="gsx-bar">
                  <i style={{ width: `${Math.max(2, (100 * r.oz) / max)}%` }} />
                </div>
              </div>
              <div style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                <p className="gsx-num gsx-v">{fmtOz(r.oz)}</p>
                <p className="gsx-d">
                  {r.kind === "maker" ? "maker spec" : "estimate"}
                </p>
                {!r.isStock && r.stockOpt ? (
                  <p
                    className="gsx-num gsx-d"
                    title="Compared with the factory part"
                  >
                    {`${fmtSigned(r.d)} vs factory`}
                  </p>
                ) : null}
              </div>
            </div>
          ))}
          {removed.map((r) => (
            <div className="gsx-row" key={`rm-${r.slot.id}`}>
              <div style={{ flex: 1 }}>
                <span className="gsx-k">{r.slot.label}</span>{" "}
                <span className="gsx-tag n">Removed</span>
                <p className="gsx-d">
                  {`Factory ${r.stockOpt?.name ?? ""} taken off`}
                </p>
              </div>
              <p className="gsx-num gsx-d">{fmtSigned(r.d)}</p>
            </div>
          ))}
          <p
            className="gsx-d"
            style={{ padding: "8px 12px", borderTop: "1px solid #1a212a" }}
          >
            “Maker spec” is the published weight. “Estimate” is worked out from
            the part's type, length and material, so treat it as a guide.
            Factory means the part the maker ships on this model; anything
            changed is aftermarket.
          </p>
        </div>
      ) : null}
    </section>
  );
}

/** Where the build balances, compared with the trigger. */
function BalanceLine({ bal }: { bal: BalancePoint }) {
  const ahead = bal.inches >= 0;
  const W = 300;
  const pad = 8;
  const s = (W - pad * 2) / Math.max(1, bal.oal);
  const tx = pad + bal.trigFromRear * s;
  const cx = pad + bal.fromRear * s;
  return (
    <div style={{ marginTop: "10px" }}>
      {Math.abs(bal.inches) < 0.05 ? (
        <p className="gsx-d">
          Balance point: about level with the trigger, on a build about{" "}
          <span className="gsx-num">{`${bal.oal.toFixed(1)} in`}</span> long.
        </p>
      ) : (
        <p className="gsx-d">
          Balance point: about{" "}
          <span className="gsx-num" style={{ color: "#e6ebf2" }}>
            {`${Math.abs(bal.inches).toFixed(1)} in`}
          </span>
          {ahead ? " in front of the trigger" : " behind the trigger"}, on a
          build about{" "}
          <span className="gsx-num">{`${bal.oal.toFixed(1)} in`}</span> long.
        </p>
      )}
      <svg
        viewBox={`0 0 ${W} 34`}
        width="100%"
        height={34}
        role="img"
        aria-label="Balance point compared with the trigger"
      >
        <line
          x1={pad}
          x2={W - pad}
          y1={17}
          y2={17}
          stroke="#37424f"
          strokeWidth={4}
          strokeLinecap="round"
        />
        <text x={pad} y={32} fontSize={9} fill="#6a7687">
          rear
        </text>
        <text x={W - pad} y={32} fontSize={9} fill="#6a7687" textAnchor="end">
          muzzle
        </text>
        <line x1={tx} x2={tx} y1={8} y2={26} stroke="#b4bfcd" strokeWidth={2} />
        <text x={tx} y={7} fontSize={9} fill="#b4bfcd" textAnchor="middle">
          trigger
        </text>
        <path d={`M${cx} 12 l6 10 h-12 z`} fill="var(--gs-accent,#2e9bff)" />
        <text
          x={cx}
          y={33}
          fontSize={9}
          fill="var(--gs-accent,#2e9bff)"
          textAnchor="middle"
        >
          balance
        </text>
      </svg>
      <p className="gsx-d">
        Worked out from each part's weight and where it sits on the 3D model. A
        balance point closer to the trigger feels lighter and quicker to swing.
      </p>
    </div>
  );
}
