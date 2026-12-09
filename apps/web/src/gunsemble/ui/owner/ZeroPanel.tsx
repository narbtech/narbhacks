"use client";

import { useMemo, useRef, useState } from "react";
import { getFirearm } from "../../catalog";
import {
  type Solution,
  solveTrajectory,
  type TrajectoryRow,
  trajectoryAt,
} from "../../catalog/ballistics";
import { slotOption } from "../../catalog/factory";
import {
  ballisticKey,
  barrelInches,
  cartridge,
  chamberOf,
  inches,
  num0,
  num1,
  num2,
  signed1,
  velocityAt,
} from "../../catalog/owner";
import { fileSlug } from "../../catalog/ownerFile";
import { topOpticFor } from "../../catalog/topOptics";
import {
  sightHeight,
  ZERO_SETS,
  type ZeroSet,
  type ZeroSettings,
  zeroClass,
} from "../../catalog/zero";
import { useExtras } from "../../state/extras";
import { useStore } from "../../state/store";
import { openCowitness } from "../cowitness/launch";
import { ExtrasIcon } from "../extras/common";
import { OwnerSources, saveWithMessage, useEscapeToClose } from "./shared";
import { drawZeroCard } from "./zeroCard";

const UNITS: [NonNullable<ZeroSettings["unit"]>, string][] = [
  ["moa", "MOA"],
  ["mil", "MRAD (mil)"],
  ["in", "Inches"],
];

const ALTITUDES = [0, 1000, 2500, 5000, 7500, 10000];

/** Hold at a row in the chosen unit: + aim over, − aim under. */
function holdOf(r: TrajectoryRow, unit: string) {
  return unit === "moa"
    ? signed1(r.moa)
    : unit === "mil"
      ? signed1(r.mil)
      : signed1(-r.y);
}

/**
 * The zero and holdover card: where the bullet goes compared with the line
 * of sight for this build's speed and sight height, as a chart and a table,
 * and saved as a phone-sized picture.
 */
export default function ZeroPanel() {
  const zs = useExtras((s) => s.zero);
  const z: ZeroSettings = zs || {};
  const picks = useExtras((s) => s.cartPick);
  const def = useStore((s) => s.def);
  const build = useStore((s) => s.build);
  const cvs = useRef<HTMLCanvasElement>(null);
  const [msg, setMsg] = useState("");
  useEscapeToClose();
  const close = () => useExtras.getState().close();
  const ch = def && build ? chamberOf(def, build, picks) : null;
  const key = ch?.key || "";
  const bc = ch?.key ? cartridge(ballisticKey(ch.key)) : null;
  const L = bc ? bc.loads.find((l) => l.id === z.load) || bc.loads[0] : null;
  const fa = ch && build ? ch.fa || getFirearm(build.firearmId) || null : null;
  const bbl = def && build ? barrelInches(def, build, fa) : null;
  const est = L ? velocityAt(key, L, bbl) : null;
  const v0 = z.v || (est ? Math.round(est.v) : null);
  const cls = L && def ? zeroClass(key, def, bbl, L) : "int";
  const set = ZERO_SETS[cls];
  const sh = def && build ? sightHeight(def, build) : { h: 1.5, how: "" };
  const h = z.h || sh.h;
  const zd = z.z || set.z;
  const wind = z.wind == null ? 10 : z.wind;
  const temp = z.temp == null ? 59 : z.temp;
  const alt = z.alt || 0;
  const sol = useMemo(() => {
    if (!L || !L.bc || !v0) return null;
    try {
      return solveTrajectory({
        v0,
        bc: L.bc,
        model: L.m || "G1",
        wGr: L.w,
        h,
        zero: zd,
        maxX: set.max,
        step: 5,
        xs: set.d,
        windMph: wind,
        altFt: alt,
        tempF: temp,
      });
    } catch {
      return null;
    }
  }, [L, v0, h, zd, set, wind, alt, temp]);
  const set2 = (p: Partial<ZeroSettings>) =>
    useExtras.setState({ zero: { ...useExtras.getState().zero, ...p } });
  const unit = z.unit || "moa";
  const rows: TrajectoryRow[] = sol?.ok
    ? set.d
        .map(
          (d) =>
            sol.rows.find((r) => Math.abs(r.x - d) < 1e-6) ||
            trajectoryAt(sol, d)
        )
        .filter((r): r is TrajectoryRow => !!r)
    : [];
  const close5 = sol?.ok ? trajectoryAt(sol, cls === "hg" ? 3 : 5) : null;
  const title = fa
    ? `${fa.brand} ${fa.model}`
    : def
      ? def.name || def.id
      : "Build";
  const opt = def && build ? slotOption(def, build, "optic") : null;
  const od = opt ? topOpticFor(opt) : null;
  const sightName = od
    ? `${od.b} ${od.n}`
    : opt
      ? (opt.brand ? `${opt.brand} ` : "") + opt.name
      : def && build && (slotOption(def, build, "sights") || def.id === "ak")
        ? "iron sights"
        : "no optic or sights yet";
  const save = () => {
    let c: HTMLCanvasElement | null = null;
    try {
      c =
        bc && L
          ? drawZeroCard(cvs.current, {
              title,
              cart: bc.n,
              L,
              v0,
              z: zd,
              h,
              unit,
              rows,
              bbl,
              optic: sightName,
              alt,
              temp,
              wind,
            })
          : null;
    } catch {
      c = null;
    }
    if (!c || !c.toBlob) {
      setMsg("Could not draw the card.");
      return;
    }
    c.toBlob((blob) => {
      if (!blob) {
        setMsg("Could not draw the card.");
        return;
      }
      saveWithMessage(
        `zero-card-${fileSlug(title || "build")}.png`,
        blob,
        "Card saved as a picture.",
        setMsg
      );
    }, "image/png");
  };
  return (
    <div
      className="gsx-modal"
      role="dialog"
      aria-modal="true"
      aria-label="Zero and holdover card"
    >
      <div className="gsx-dlg" style={{ maxWidth: "1100px" }}>
        <div className="gsx-hd">
          <h2>Zero and holdover card</h2>
          <button
            type="button"
            className="gsx-btn ghost"
            aria-label="Close"
            onClick={close}
          >
            <ExtrasIcon kind="x" size={18} />
          </button>
        </div>
        {!L || !bc ? (
          <div style={{ padding: "16px" }}>
            <p className="gsx-d">
              Pick this build's cartridge in Ammo and performance first.
            </p>
          </div>
        ) : (
          <div className="gsx-own-body">
            <div className="gsx-own-side">
              <div>
                <p className="gsx-k">Build</p>
                <p className="gsx-v">{title}</p>
                <p className="gsx-d">
                  {`${bc.n}${bbl != null ? ` · ${inches(bbl)} in barrel` : ""} · ${sightName}`}
                </p>
              </div>
              <div>
                <label className="gsx-k gsx-own-lbl" htmlFor="gsx-z-load">
                  Load
                </label>
                <select
                  id="gsx-z-load"
                  className="gsx-sel"
                  value={L.id}
                  onChange={(e) => {
                    set2({ load: e.target.value, v: null });
                    useExtras.setState({ ammoLoad: e.target.value });
                  }}
                >
                  {bc.loads.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.l}
                    </option>
                  ))}
                </select>
                {L.bc ? (
                  <p className="gsx-own-note" style={{ marginTop: "4px" }}>
                    {`BC ${L.bc} (${L.m || "G1"})${L.bcFrom ? `: ${L.bcFrom}` : ""}`}
                  </p>
                ) : null}
              </div>
              <div className="gsx-own-row2">
                <div>
                  <label className="gsx-k gsx-own-lbl" htmlFor="gsx-z-v">
                    Speed (fps)
                  </label>
                  <input
                    id="gsx-z-v"
                    className="gsx-own-in gsx-num"
                    type="number"
                    inputMode="numeric"
                    min={300}
                    max={4500}
                    step={5}
                    value={v0 || ""}
                    onChange={(e) => {
                      const n = Number.parseFloat(e.target.value);
                      set2({ v: n > 0 ? n : null });
                    }}
                  />
                </div>
                <div>
                  <label className="gsx-k gsx-own-lbl" htmlFor="gsx-z-h">
                    Sight height (in)
                  </label>
                  <input
                    id="gsx-z-h"
                    className="gsx-own-in gsx-num"
                    type="number"
                    inputMode="decimal"
                    min={0.2}
                    max={6}
                    step={0.05}
                    value={z.h || ""}
                    onChange={(e) => {
                      const n = Number.parseFloat(e.target.value);
                      set2({ h: n > 0 ? n : null });
                    }}
                  />
                </div>
              </div>
              <p className="gsx-own-note">
                {z.v
                  ? "Speed: your figure. "
                  : `Speed: estimate for this barrel (${
                      est && est.how === "none"
                        ? "test-barrel figure"
                        : "from published data"
                    }); type your chronograph reading to replace it. `}
                {`Sight height: ${sh.how} Measure from the centre of the barrel to the centre of your optic or rear sight and type yours.`}
              </p>
              <div>
                <p className="gsx-k" style={{ marginBottom: "4px" }}>
                  Zero distance
                </p>
                <div className="gsx-chips">
                  {set.zeros.map((d) => (
                    <button
                      key={d}
                      type="button"
                      className="gsx-chip"
                      aria-pressed={zd === d}
                      onClick={() => set2({ z: d })}
                    >
                      {`${d} yd`}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="gsx-k" style={{ marginBottom: "4px" }}>
                  Holds in
                </p>
                <div className="gsx-chips">
                  {UNITS.map((u) => (
                    <button
                      key={u[0]}
                      type="button"
                      className="gsx-chip"
                      aria-pressed={unit === u[0]}
                      onClick={() => set2({ unit: u[0] })}
                    >
                      {u[1]}
                    </button>
                  ))}
                </div>
                {od && od.cw === "mag" ? (
                  <p className="gsx-own-note" style={{ marginTop: "4px" }}>
                    Use the unit your scope's turrets and reticle use.
                  </p>
                ) : null}
              </div>
              <div className="gsx-own-row2">
                <div>
                  <label className="gsx-k gsx-own-lbl" htmlFor="gsx-z-alt">
                    Altitude (ft)
                  </label>
                  <select
                    id="gsx-z-alt"
                    className="gsx-sel"
                    value={alt}
                    onChange={(e) =>
                      set2({ alt: Number.parseFloat(e.target.value) || 0 })
                    }
                  >
                    {ALTITUDES.map((a) => (
                      <option key={a} value={a}>
                        {a ? a.toLocaleString("en-US") : "Sea level"}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="gsx-k gsx-own-lbl" htmlFor="gsx-z-t">
                    Air temp (°F)
                  </label>
                  <input
                    id="gsx-z-t"
                    className="gsx-own-in gsx-num"
                    type="number"
                    inputMode="numeric"
                    min={-40}
                    max={120}
                    step={1}
                    value={temp}
                    onChange={(e) => {
                      const n = Number.parseFloat(e.target.value);
                      set2({ temp: Number.isFinite(n) ? n : 59 });
                    }}
                  />
                </div>
              </div>
              <div>
                <p className="gsx-k" style={{ marginBottom: "4px" }}>
                  Crosswind for the drift column
                </p>
                <div className="gsx-chips">
                  {[5, 10, 15].map((w) => (
                    <button
                      key={w}
                      type="button"
                      className="gsx-chip"
                      aria-pressed={wind === w}
                      onClick={() => set2({ wind: w })}
                    >
                      {`${w} mph`}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="gsx-own-main">
              {!sol ? (
                <p className="gsx-d">
                  {L.bc
                    ? "Type a speed to work out the card."
                    : "No published ballistic coefficient for this load, so its path can't be worked out."}
                </p>
              ) : !sol.ok ? (
                <p className="gsx-lvl-warn">{sol.err}</p>
              ) : (
                <>
                  <div className="gsx-card" style={{ padding: "10px 12px" }}>
                    <ZeroLine sol={sol} zd={zd} />
                    {close5 ? (
                      <p className="gsx-d" style={{ marginTop: "4px" }}>
                        {`Up close (${num0(close5.x)} yd) it hits about ${num1(
                          Math.abs(close5.y)
                        )} in ${close5.y < 0 ? "below" : "above"} where the ${
                          opt ? "optic points" : "sights point"
                        }: the sight sits above the barrel. Aim a little high on small targets close in.`}
                      </p>
                    ) : null}
                  </div>
                  <ZeroChart sol={sol} set={set} />
                  <div className="gsx-own-tw">
                    <table className="gsx-tbl">
                      <thead>
                        <tr>
                          {[
                            "Yards",
                            "Path (in)",
                            `Hold ${unit === "moa" ? "(MOA)" : unit === "mil" ? "(mil)" : "(in)"}`,
                            "Speed (fps)",
                            "Energy (ft-lb)",
                            `${wind} mph wind (in)`,
                            "Time (s)",
                          ].map((hd) => (
                            <th key={hd}>{hd}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {rows.map((r) => (
                          <tr
                            key={r.x}
                            className={Math.abs(r.x - zd) < 0.01 ? "z" : ""}
                          >
                            <td className="gsx-num">{num0(r.x)}</td>
                            <td className="gsx-num">{signed1(r.y)}</td>
                            <td className="gsx-num">
                              {r.x ? holdOf(r, unit) : "—"}
                            </td>
                            <td className="gsx-num">{num0(r.v)}</td>
                            <td className="gsx-num">{num0(r.e)}</td>
                            <td className="gsx-num">{num1(r.w)}</td>
                            <td className="gsx-num">{num2(r.t)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p className="gsx-own-note">
                    {`Path: where the bullet is compared with your line of sight (minus is low). Hold: how far to aim over (+) or under (−) at that distance${
                      unit === "in"
                        ? "."
                        : ", or dial the same amount up or down."
                    } Wind drift is for a full-value crosswind.`}
                  </p>
                  <div className="gsx-own-btns" style={{ marginTop: 0 }}>
                    <button type="button" className="gsx-btn p" onClick={save}>
                      Save card as a picture
                    </button>
                    <button
                      type="button"
                      className="gsx-btn"
                      onClick={() => openCowitness()}
                    >
                      <ExtrasIcon kind="cw" size={15} />
                      Co-witness view
                    </button>
                  </div>
                  {msg ? (
                    // biome-ignore lint/a11y/useSemanticElements: the save result, a line of text like the rest of the panel
                    <p className="gsx-d" role="status">
                      {msg}
                    </p>
                  ) : null}
                  <p className="gsx-own-note">
                    {`An estimate from published data in standard air${
                      z.alt || (z.temp != null && z.temp !== 59)
                        ? " adjusted for your altitude and temperature"
                        : ""
                    }. Your gun, ammunition lot and conditions will differ: confirm on paper at your zero distance and at the distances you shoot before relying on these holds. Zero your optic the way its manual describes.`}
                  </p>
                  <OwnerSources
                    keys={[L.vSrc, L.bcSrc, est?.src?.[1], "pbc", "model3d"]}
                  />
                </>
              )}
            </div>
            {/* biome-ignore lint/a11y/noAriaHiddenOnFocusable: never shown or focused (display: none); only the saved picture is drawn on it */}
            <canvas
              ref={cvs}
              width={1080}
              height={1350}
              style={{ display: "none" }}
              aria-hidden="true"
            />
          </div>
        )}
      </div>
    </div>
  );
}

/** "Zeroed at 50 yd. It crosses the line of sight again at 226 yd. ..." (or the near crossing for a far zero). */
function ZeroLine({ sol, zd }: { sol: Solution; zd: number }) {
  let other: number | null = null;
  let upWay = false;
  if (sol.near != null && Math.abs(sol.near - zd) < 0.5) other = sol.far;
  else if (sol.far != null && Math.abs(sol.far - zd) < 0.5) {
    other = sol.near;
    upWay = true;
  }
  const apex = sol.apex;
  const hi = apex && apex.y > 0.05 && apex.x > 0.5;
  return (
    <p className="gsx-v">
      {`Zeroed at ${zd} yd. `}
      {other != null && other > 0.5 ? (
        <>
          {upWay
            ? "On the way up the bullet also crosses the line of sight at "
            : "It crosses the line of sight again at "}
          <b>{`${num0(other)} yd`}</b>
          {". "}
        </>
      ) : null}
      {hi && apex ? (
        <>
          {"Highest point: "}
          <b>{`${signed1(apex.y)} in`}</b>
          {` above the line of sight at ${num0(apex.x)} yd.`}
        </>
      ) : null}
    </p>
  );
}

/** The bullet's path against the line of sight, out to the table's last distance. */
function ZeroChart({ sol, set }: { sol: Solution; set: ZeroSet }) {
  const W = 640;
  const H = 232;
  const pl = 40;
  const pr = 12;
  const pt = 26;
  const pb = 26;
  const maxX = set.d[set.d.length - 1];
  const pts: [number, number][] = [];
  let lo = 0;
  let hi = 0;
  for (let x = 0; x <= maxX; x += Math.max(1, maxX / 160)) {
    const r = trajectoryAt(sol, x);
    if (r) {
      pts.push([x, r.y]);
      if (r.y < lo) lo = r.y;
      if (r.y > hi) hi = r.y;
    }
  }
  lo = Math.min(lo, -1);
  hi = Math.max(hi, 1);
  const sx = (v: number) => pl + (v / maxX) * (W - pl - pr);
  const sy = (v: number) => pt + ((hi - v) / (hi - lo)) * (H - pt - pb);
  const path = pts
    .map(
      (p, i) => `${i ? "L" : "M"}${sx(p[0]).toFixed(1)} ${sy(p[1]).toFixed(1)}`
    )
    .join(" ");
  const ticksY: number[] = [];
  const step = hi - lo > 60 ? 20 : hi - lo > 24 ? 10 : hi - lo > 8 ? 4 : 1;
  for (let t = Math.ceil(lo / step) * step; t <= hi; t += step) ticksY.push(t);
  const ticksX: number[] = [];
  const sxStep =
    maxX <= 30
      ? 5
      : maxX <= 60
        ? 10
        : maxX <= 150
          ? 25
          : maxX <= 300
            ? 50
            : 100;
  for (let t = 0; t <= maxX + 1e-9; t += sxStep) ticksX.push(t);
  return (
    <svg
      className="gsx-own-chart"
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label="Bullet path compared with the line of sight"
    >
      {ticksY.map((v) => (
        <g key={`y${v}`}>
          <line
            x1={pl}
            x2={W - pr}
            y1={sy(v)}
            y2={sy(v)}
            stroke={v === 0 ? "#6a7687" : "#1a212a"}
            strokeWidth={v === 0 ? 1.2 : 1}
            strokeDasharray={v === 0 ? "5 4" : undefined}
          />
          <text
            x={pl - 6}
            y={sy(v) + 3}
            fontSize={10}
            fill="#8a97a8"
            textAnchor="end"
          >
            {(v > 0 ? "+" : "") + v}
          </text>
        </g>
      ))}
      {ticksX.map((d) => (
        <g key={`x${d}`}>
          {d ? (
            <line
              x1={sx(d)}
              x2={sx(d)}
              y1={pt}
              y2={H - pb}
              stroke="#141a21"
              strokeWidth={1}
            />
          ) : null}
          <text
            x={sx(d)}
            y={H - 8}
            fontSize={10}
            fill="#8a97a8"
            textAnchor="middle"
          >
            {d}
          </text>
        </g>
      ))}
      <text x={W - pr} y={12} fontSize={10} fill="#6a7687" textAnchor="end">
        inches vs line of sight · yards
      </text>
      <path
        d={path}
        fill="none"
        stroke="var(--gs-accent,#2e9bff)"
        strokeWidth={2.2}
      />
      {[sol.near, sol.far]
        .filter((v): v is number => v != null && v > 0.5 && v <= maxX)
        .map((v, i) => (
          <circle
            // near first, then far
            key={i === 0 ? "z0" : "z1"}
            cx={sx(v)}
            cy={sy(0)}
            r={4}
            fill="#3ddc97"
          />
        ))}
    </svg>
  );
}
