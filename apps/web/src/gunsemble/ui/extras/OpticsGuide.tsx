"use client";

import { useEffect, useState } from "react";
import { getFirearm } from "../../catalog";
import {
  DOT_COLORS,
  OPTIC_SOURCES,
  PRICE_REASONS,
  TOP_OPTICS,
  TOP_OPTICS_NOTE,
  type TopOptic,
} from "../../catalog/research/top-optics";
import { mountSystemFor, mountsFor } from "../../catalog/topOptics";
import { useExtras } from "../../state/extras";
import { useStore } from "../../state/store";
import { openCowitness } from "../cowitness/launch";
import { ExtrasIcon, SourceList } from "./common";
import { COWITNESS_LABELS, PlateList } from "./MountingSection";

export const OPTIC_CATEGORY_LABELS: Record<TopOptic["cat"], string> = {
  pistol: "Pistol red dots",
  dot: "Rifle red dots",
  holo: "Holographic and large-window",
  prism: "Prism sights",
  lpvo: "LPVOs and fixed-power",
  scope: "Hunting and precision scopes",
  mag: "Magnifiers",
};

const CATEGORIES = [
  ["all", "All"],
  ["pistol", "Pistol dots"],
  ["rifle", "Rifle dots and holo"],
  ["mag", "Prisms, LPVOs, magnifiers"],
  ["scope", "Scopes"],
] as const;
type Category = (typeof CATEGORIES)[number][0];

function inCategory(cat: Category, o: TopOptic) {
  return (
    cat === "all" ||
    (cat === "pistol" && o.cat === "pistol") ||
    (cat === "rifle" && (o.cat === "dot" || o.cat === "holo")) ||
    (cat === "mag" &&
      (o.cat === "prism" || o.cat === "lpvo" || o.cat === "mag")) ||
    (cat === "scope" && o.cat === "scope")
  );
}

/** The top-50 optics with reticles, colours, prices and the plates that fit each. */
export function OpticsGuide() {
  const focus = useExtras((x) => x.guideFocus);
  const def = useStore((x) => x.def);
  const build = useStore((x) => x.build);
  const [cat, setCat] = useState<Category>("all");
  const [q, setQ] = useState("");
  const [exp, setExp] = useState<string | null>(focus);
  const fa = build ? getFirearm(build.firearmId) : null;
  const sys = def ? mountSystemFor(def, fa) : null;
  useEffect(() => {
    if (!focus) return;
    setExp(focus);
    const t = setTimeout(() => {
      document
        .getElementById(`gsx-g-${focus}`)
        ?.scrollIntoView({ block: "start" });
    }, 30);
    return () => clearTimeout(t);
  }, [focus]);
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      if (e.key === "Escape") useExtras.getState().close();
    };
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  }, []);
  const list = TOP_OPTICS.filter(
    (o) =>
      inCategory(cat, o) &&
      (!q || `${o.b} ${o.n}`.toLowerCase().includes(q.toLowerCase()))
  ).sort((a, b) => (a.pop || 99) - (b.pop || 99));
  const slot = def?.slots.find((x) => x.id === "optic");
  const mslot = def?.slots.find((x) => x.id === "magnifier");
  return (
    <div
      className="gsx-modal"
      role="dialog"
      aria-modal="true"
      aria-label="Optics guide"
    >
      <div className="gsx-dlg" style={{ maxWidth: "980px" }}>
        <div className="gsx-hd">
          <h2>Optics guide: top 50, reticles, plates</h2>
          <button
            type="button"
            className="gsx-btn ghost"
            aria-label="Close"
            onClick={() => useExtras.getState().close()}
          >
            <ExtrasIcon kind="x" size={18} />
          </button>
        </div>
        <div
          style={{
            padding: "10px 14px",
            borderBottom: "1px solid #1a212a",
            display: "flex",
            flexDirection: "column",
            gap: "8px",
          }}
        >
          <div className="gsx-chips">
            {CATEGORIES.map(([id, label]) => (
              <button
                key={id}
                type="button"
                className="gsx-chip"
                aria-pressed={cat === id}
                onClick={() => setCat(id)}
              >
                {label}
              </button>
            ))}
          </div>
          <input
            className="gsx-sel"
            type="search"
            placeholder="Search optics"
            aria-label="Search optics"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <p className="gsx-d">{TOP_OPTICS_NOTE}</p>
        </div>
        <div className="gsx-body" style={{ padding: "12px 14px" }}>
          {list.map((o) => {
            const open = exp === o.id;
            const mounts = mountsFor(o);
            const sl = o.cat === "mag" ? mslot : slot;
            const availId = sl
              ? [...(o.catIds ?? []), `gx-${o.id}`].find((id) =>
                  sl.options.some((op) => op.id === id)
                )
              : undefined;
            const onBuild =
              !!sl && !!availId && build?.picks[sl.id] === availId;
            return (
              <div key={o.id} id={`gsx-g-${o.id}`} className="gsx-opt">
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => setExp(open ? null : o.id)}
                >
                  <span className="gsx-rank">{o.pop ? `#${o.pop}` : "–"}</span>
                  <span style={{ flex: 1, minWidth: 0 }}>
                    <span
                      className="gsx-v"
                      style={{ display: "block", fontWeight: 500 }}
                    >
                      {`${o.b} ${o.n}`}
                    </span>
                    <span className="gsx-d" style={{ display: "block" }}>
                      {[
                        OPTIC_CATEGORY_LABELS[o.cat],
                        o.mag || null,
                        o.oz != null ? `${o.oz} oz` : null,
                        `${o.fp.map((f) => f.toUpperCase()).join("/")} footprint`,
                        `${mounts.length} plates/mounts`,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </span>
                  </span>
                  <span style={{ display: "flex", gap: "4px" }}>
                    {o.col.map((c) => (
                      <span
                        key={c}
                        className="gsx-sw"
                        title={DOT_COLORS[c].label}
                        style={{
                          background: DOT_COLORS[c].hex,
                          color: DOT_COLORS[c].hex,
                        }}
                      />
                    ))}
                  </span>
                  <span
                    className="gsx-num gsx-d"
                    style={{
                      whiteSpace: "nowrap",
                      minWidth: "84px",
                      textAlign: "right",
                    }}
                  >
                    {o.tiers[0] ? o.tiers[0][1].replace(/\s*\(.*\)/, "") : ""}
                  </span>
                </button>
                {open ? (
                  <div style={{ padding: "0 12px 12px" }}>
                    <div className="gsx-grid2" style={{ marginBottom: "10px" }}>
                      <div>
                        <p className="gsx-k">Reticles</p>
                        <p className="gsx-d">
                          {o.ret.map((r) => r.n).join("; ") || "—"}
                        </p>
                        <p className="gsx-k" style={{ marginTop: "6px" }}>
                          Colours
                        </p>
                        <p className="gsx-d">
                          {o.col.map((c) => DOT_COLORS[c].label).join(", ") ||
                            "—"}
                        </p>
                        <p className="gsx-k" style={{ marginTop: "6px" }}>
                          Co-witness
                        </p>
                        <p className="gsx-d">{COWITNESS_LABELS[o.cw]}</p>
                      </div>
                      <div>
                        <p className="gsx-k">Weight</p>
                        <p className="gsx-d">
                          {o.oz != null
                            ? `${o.oz} oz (${(o.oz * 28.3495).toFixed(0)} g)${
                                o.ozNote ? `, ${o.ozNote}` : ""
                              }`
                            : "Not published by the maker"}
                        </p>
                        <p className="gsx-k" style={{ marginTop: "6px" }}>
                          Power and build
                        </p>
                        <p className="gsx-d">
                          {[
                            o.em
                              ? o.em === "enclosed"
                                ? "Enclosed emitter"
                                : "Open emitter"
                              : null,
                            o.batt,
                            o.life,
                          ]
                            .filter(Boolean)
                            .join(" · ") || "—"}
                        </p>
                        <p className="gsx-k" style={{ marginTop: "6px" }}>
                          Price by version
                        </p>
                        {o.tiers.map((t) => (
                          <p key={t[0]} className="gsx-d">
                            {`${t[0]}: `}
                            <span
                              className="gsx-num"
                              style={{ color: "#e6ebf2" }}
                            >
                              {t[1]}
                            </span>
                          </p>
                        ))}
                      </div>
                    </div>
                    {o.why.length ? (
                      <div style={{ marginBottom: "10px" }}>
                        <p className="gsx-k">Why the prices differ</p>
                        {o.why.map((w) => (
                          <p key={w} className="gsx-d">
                            {PRICE_REASONS[w]}
                          </p>
                        ))}
                      </div>
                    ) : null}
                    {o.note ? (
                      <p className="gsx-d" style={{ marginBottom: "8px" }}>
                        {o.note}
                      </p>
                    ) : null}
                    <div
                      style={{
                        display: "flex",
                        gap: "8px",
                        flexWrap: "wrap",
                        marginBottom: "10px",
                      }}
                    >
                      {o.cat !== "mag" ? (
                        <button
                          type="button"
                          className="gsx-btn p"
                          onClick={() => openCowitness(o.id)}
                        >
                          <ExtrasIcon kind="cw" size={15} />
                          Preview in co-witness view
                        </button>
                      ) : null}
                      {sl && availId ? (
                        <button
                          type="button"
                          className="gsx-btn"
                          disabled={onBuild}
                          onClick={() =>
                            useStore.getState().setPick(sl.id, availId)
                          }
                        >
                          {onBuild ? "On your build" : "Put on my build"}
                        </button>
                      ) : null}
                    </div>
                    <p className="gsx-k" style={{ marginBottom: "6px" }}>
                      Compatible plates and mounts
                    </p>
                    <PlateList o={o} sys={sys} />
                    <SourceList map={OPTIC_SOURCES} keys={o.src} />
                  </div>
                ) : null}
              </div>
            );
          })}
          {list.length ? null : <p className="gsx-d">No optics match.</p>}
        </div>
      </div>
    </div>
  );
}
