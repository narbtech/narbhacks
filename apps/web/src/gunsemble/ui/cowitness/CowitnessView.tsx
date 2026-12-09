"use client";

import { useEffect } from "react";
import {
  IRON_HEIGHT_LABELS,
  IRON_SOURCES,
} from "../../catalog/research/iron-sights";
import {
  DOT_COLORS,
  OPTIC_SOURCES,
  type OpticCategory,
  PRICE_REASONS,
  TOP_OPTICS,
  type TopOptic,
} from "../../catalog/research/top-optics";
import {
  dotColor,
  isPistolPlatform,
  mountsFor,
  topOptic,
} from "../../catalog/topOptics";
import { type CowitnessSettings, useExtras } from "../../state/extras";
import { useStore } from "../../state/store";
import { ExtrasIcon, SourceList } from "../extras/common";
import { COWITNESS_LABELS } from "../extras/MountingSection";
import { OPTIC_CATEGORY_LABELS } from "../extras/OpticsGuide";
import {
  ironById,
  ironDefault,
  ironMode,
  ironSwatch,
  ironsFor,
  isGlockBuild,
} from "./irons";
import {
  availableOpticId,
  cowitnessInit,
  opticZooms,
  previewCowitnessOptic,
} from "./open";
import { SightPicture, VZ_MAX, VZ_MIN, vzStep } from "./SightPicture";

type SetCw = (patch: Partial<CowitnessSettings>) => void;

const VIEW_PRESETS: [number, string][] = [
  [0.4, "Whole optic"],
  [1, "Normal"],
  [2.2, "Close-up"],
  [6, "Fully in"],
];

/** View zoom, eye focus and light. */
function ViewSettings({ s, set }: { s: CowitnessSettings; set: SetCw }) {
  const vz = s.vz || 1;
  return (
    <div>
      <p className="gsx-k" style={{ marginBottom: "4px" }}>
        View zoom
      </p>
      <div className="gsx-chips">
        {VIEW_PRESETS.map((p) => (
          <button
            key={p[0]}
            type="button"
            className="gsx-chip"
            aria-pressed={Math.abs(vz - p[0]) < 0.02}
            onClick={() => set({ vz: p[0] })}
          >
            {p[1]}
          </button>
        ))}
      </div>
      <input
        type="range"
        className="gsx-range"
        min={VZ_MIN}
        max={VZ_MAX}
        step={0.05}
        value={vz}
        aria-label="View zoom"
        onChange={(e) => set({ vz: Number.parseFloat(e.target.value) })}
      />
      <p className="gsx-d">
        {vz < 0.9
          ? "Zoomed out: the whole optic, its glass, the reticle and the iron sights, the way they sit on the gun."
          : vz > 1.1
            ? "Zoomed in on the glass and reticle. Everything grows together, so the reticle stays to scale with the target."
            : "Normal view from your shooting position: about what one eye sees when you aim."}
      </p>
      <p className="gsx-k" style={{ margin: "10px 0 4px" }}>
        Eye focus
      </p>
      <div className="gsx-chips">
        {[
          ["target", "Target"],
          ["sights", "Front sight"],
        ].map((m) => (
          <button
            key={m[0]}
            type="button"
            className="gsx-chip"
            aria-pressed={(s.focus || "target") === m[0]}
            onClick={() => set({ focus: m[0] })}
          >
            {m[1]}
          </button>
        ))}
      </div>
      <p className="gsx-d">
        {(s.focus || "target") === "sights"
          ? "Focused on the front sight, as with iron sights alone: the target and the dot go soft."
          : "Focused on the target, as you would with a red dot: the dot is sharp, and the gun and iron sights close to your eye go soft."}
      </p>
      <p className="gsx-k" style={{ margin: "10px 0 4px" }}>
        Light
      </p>
      <div className="gsx-chips">
        {[
          ["day", "Daylight"],
          ["low", "Low light"],
        ].map((m) => (
          <button
            key={m[0]}
            type="button"
            className="gsx-chip"
            aria-pressed={(s.light || "day") === m[0]}
            onClick={() => set({ light: m[0] })}
          >
            {m[1]}
          </button>
        ))}
      </div>
      {s.light === "low" ? (
        <p className="gsx-d" style={{ marginTop: "6px" }}>
          Low light: the range is dimmed. Tritium lamps glow on their own.
          Glow-in-the-dark (photoluminescent) rings glow faintly after being in
          light. Painted rings and fiber optics need outside light, so they
          fade.
        </p>
      ) : null}
    </div>
  );
}

/** Iron sight model, which irons show, colours and height against the window. */
function IronSettings({
  s,
  set,
  o,
  plat,
  platId,
  magOn,
}: {
  s: CowitnessSettings;
  set: SetCw;
  o: TopOptic;
  plat: "pistol" | "rifle";
  platId: string | null;
  magOn: boolean;
}) {
  if (o.mag)
    return (
      <p className="gsx-d">
        Magnified optics are not co-witnessed with iron sights. Shooters who
        want backup irons usually add 45-degree offset sights.
      </p>
    );
  const trit = s.trit || "all";
  const all = ironsFor(plat);
  const list = all.filter(
    (x) => trit === "all" || (trit === "yes" ? x.trit : !x.trit)
  );
  let iron = s.iron === "none" ? null : ironById(s.iron);
  if (iron && iron.plat !== plat) iron = ironById(ironDefault(plat));
  const which = iron ? s.which || "both" : "none";
  const col = iron
    ? iron.cols.find((c) => c.id === s.ironCol) || iron.cols[0]
    : null;
  const rcol = iron?.rcols
    ? iron.rcols.find((c) => c.id === s.ironRcol) || iron.rcols[0]
    : null;
  const mode = s.mode === "below" || s.mode === "lower" ? s.mode : "abs";
  const pickIron = (id: string) => {
    const n = id === "none" ? null : ironById(id);
    set({
      iron: id,
      ironCol: null,
      ironRcol: null,
      which: n ? (which === "none" ? "both" : which) : "none",
      mode: ironMode(n, o),
    });
  };
  const modeTxt =
    mode === "abs"
      ? `Absolute: the front sight post sits right under the dot, so both line up on the same point.${
          o.cat === "pistol"
            ? " On most optic-cut pistols this needs taller, suppressor-height sights; the exact height depends on the optic, plate and slide."
            : ""
        }`
      : mode === "lower"
        ? "Lower 1/3: the irons line up in the bottom third of the window, leaving more clear glass around the dot."
        : "Below the window: the irons sit lower than the glass, so you see the dot on its own and the irons only if you drop your head. Standard-height pistol sights usually end up here with a slide-mounted dot; the exact height depends on the sight, optic, plate and slide.";
  const heightWarn =
    iron && iron.h === "std" && mode !== "below" && plat === "pistol"
      ? "This is a standard-height set. On most optic-cut slides it sits below the window rather than where it is drawn now."
      : iron && iron.h === "supp" && mode === "below"
        ? "This set is made tall enough to show through many pistol optics."
        : null;
  return (
    <div>
      <p className="gsx-k" style={{ marginBottom: "4px" }}>
        Iron sights
      </p>
      {magOn ? (
        <p className="gsx-d" style={{ marginBottom: "6px" }}>
          With the magnifier flipped in you look through it, not over the iron
          sights. Turn the magnifier off to see them.
        </p>
      ) : null}
      {/* biome-ignore lint/a11y/useSemanticElements: a labelled row of toggle chips, styled like every other chip row */}
      <div className="gsx-chips" role="group" aria-label="Tritium">
        {[
          ["all", "All sights"],
          ["yes", "With tritium"],
          ["no", "Without tritium"],
        ].map((m) => (
          <button
            key={m[0]}
            type="button"
            className="gsx-chip"
            aria-pressed={trit === m[0]}
            onClick={() => {
              const keep =
                iron &&
                (m[0] === "all" || (m[0] === "yes" ? iron.trit : !iron.trit));
              const first = all.filter(
                (x) => m[0] === "all" || (m[0] === "yes" ? x.trit : !x.trit)
              )[0];
              if (!keep && first) {
                const n = first;
                set({
                  trit: m[0],
                  iron: n.id,
                  ironCol: null,
                  ironRcol: null,
                  which: which === "none" ? "both" : which,
                  mode: ironMode(n, o),
                });
              } else set({ trit: m[0] });
            }}
          >
            {m[1]}
          </button>
        ))}
      </div>
      <label
        className="gsx-k"
        htmlFor="gsx-cw-iron"
        style={{ display: "block", margin: "8px 0 4px" }}
      >
        Sight model
      </label>
      <select
        id="gsx-cw-iron"
        className="gsx-sel"
        value={iron ? iron.id : "none"}
        onChange={(e) => pickIron(e.target.value)}
      >
        <option value="none">No iron sights</option>
        {list.concat(iron && list.indexOf(iron) < 0 ? [iron] : []).map((x) => (
          <option key={x.id} value={x.id}>
            {`${x.b} ${x.n}${x.trit ? " (tritium)" : ""}`}
          </option>
        ))}
      </select>
      {iron ? (
        <p className="gsx-d" style={{ marginTop: "6px" }}>
          {[
            iron.hl || IRON_HEIGHT_LABELS[iron.h],
            iron.trit ? "Tritium" : "No tritium",
            iron.price || "Price not checked",
          ].join(" · ")}
        </p>
      ) : null}
      {iron ? <p className="gsx-d">{iron.sold}</p> : null}
      {iron && plat === "rifle" && platId && platId !== "ar15" ? (
        <p className="gsx-d">
          These are AR-15 pattern sights, shown for the sight picture. Your
          rifle's own iron sights may look different.
        </p>
      ) : null}
      {iron && plat === "pistol" && !isGlockBuild() ? (
        <p className="gsx-d">
          These sights are listed for Glock pistols. Most makers sell versions
          for other pistols too; check the maker's fit list for yours.
        </p>
      ) : null}
      {iron ? (
        <div>
          <p className="gsx-k" style={{ margin: "10px 0 4px" }}>
            Show
          </p>
          <div className="gsx-chips">
            {[
              ["both", "Front and rear"],
              ["front", "Front only"],
              ["rear", "Rear only"],
            ].map((m) => (
              <button
                key={m[0]}
                type="button"
                className="gsx-chip"
                aria-pressed={which === m[0]}
                disabled={magOn}
                onClick={() => set({ which: m[0] })}
              >
                {m[1]}
              </button>
            ))}
          </div>
          {which === "front" ? (
            <p className="gsx-d" style={{ marginTop: "6px" }}>
              Front sight only, with no rear sight in view. Some shooters run a
              dot this way; check with the maker whether your slide or plate is
              set up for it.
            </p>
          ) : which === "rear" ? (
            <p className="gsx-d" style={{ marginTop: "6px" }}>
              Rear sight only, with no front sight in view.
            </p>
          ) : iron.frontOnly ? (
            <p className="gsx-d" style={{ marginTop: "6px" }}>
              This product is a front post only; the rear aperture drawn with it
              is generic.
            </p>
          ) : null}
          {iron.cols.length > 1 ||
          iron.cols[0].ring ||
          iron.cols[0].fiber ||
          iron.cols[0].lamp ? (
            <div>
              <p className="gsx-k" style={{ margin: "10px 0 4px" }}>
                {iron.rcols ? "Front colour" : "Colour"}
              </p>
              <div className="gsx-chips">
                {iron.cols.map((c) => {
                  const hx = ironSwatch(c);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      className="gsx-chip"
                      aria-pressed={col?.id === c.id}
                      onClick={() => set({ ironCol: c.id })}
                    >
                      <span
                        className="gsx-sw"
                        style={{ background: hx, color: hx }}
                      />
                      {c.label}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}
          {iron.rcols ? (
            <div>
              <p className="gsx-k" style={{ margin: "10px 0 4px" }}>
                Rear
              </p>
              <div className="gsx-chips">
                {iron.rcols.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    className="gsx-chip"
                    aria-pressed={rcol?.id === c.id}
                    onClick={() => set({ ironRcol: c.id })}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
          <p className="gsx-k" style={{ margin: "10px 0 4px" }}>
            Height
          </p>
          <div className="gsx-chips">
            {[
              ["abs", "Absolute"],
              ["lower", "Lower 1/3"],
              ["below", "Below the window"],
            ].map((m) => (
              <button
                key={m[0]}
                type="button"
                className="gsx-chip"
                aria-pressed={mode === m[0]}
                disabled={magOn}
                onClick={() => set({ mode: m[0] })}
              >
                {m[1]}
              </button>
            ))}
          </div>
          <p className="gsx-d" style={{ marginTop: "6px" }}>
            {modeTxt}
          </p>
          {heightWarn ? (
            <p className="gsx-d" style={{ color: "#f5b942" }}>
              {heightWarn}
            </p>
          ) : null}
          {plat === "pistol" &&
          iron.h === "std" &&
          mode === "below" &&
          o.cat === "pistol" ? (
            <button
              type="button"
              className="gsx-btn"
              style={{ marginTop: "6px" }}
              onClick={() => pickIron("trij-supp")}
            >
              Compare with suppressor-height sights
            </button>
          ) : null}
          <p className="gsx-d">{`This optic is made for: ${COWITNESS_LABELS[o.cw]}.`}</p>
          <SourceList map={IRON_SOURCES} keys={iron.src} />
        </div>
      ) : (
        <p className="gsx-d" style={{ marginTop: "6px" }}>
          No iron sights in view. Many shooters run a dot alone or with folding
          backup sights laid down.
        </p>
      )}
    </div>
  );
}

const ORDER_PISTOL: OpticCategory[] = [
  "pistol",
  "dot",
  "holo",
  "prism",
  "lpvo",
  "scope",
];
const ORDER_RIFLE: OpticCategory[] = [
  "dot",
  "holo",
  "prism",
  "lpvo",
  "scope",
  "pistol",
];

/**
 * The co-witness view: what the shooter sees through an optic, with iron
 * sights, reticle, colour, light and distance choices, price by version and
 * the plates that fit. It can shrink to a bar to look at the 3D model, which
 * meanwhile shows the chosen optic as a preview.
 */
export default function CowitnessView() {
  const s = useExtras((x) => x.cw);
  const min = useExtras((x) => x.cwMin);
  const def = useStore((x) => x.def);
  const build = useStore((x) => x.build);
  const pistol = def ? isPistolPlatform(def.id) : true;
  const o = topOptic(s.optic) || TOP_OPTICS[0];
  const set: SetCw = (p) => useExtras.getState().setCw(p);
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      if (e.key === "Escape") useExtras.getState().close();
    };
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  }, []);
  const opticId = o.id;
  useEffect(() => {
    const od = topOptic(opticId);
    if (od) previewCowitnessOptic(od);
  }, [opticId]);
  if (min)
    return (
      // biome-ignore lint/a11y/useSemanticElements: a small floating bar over the 3D view, kept as the same element as before
      <div
        className="gsx-mini"
        role="region"
        aria-label="Co-witness view, minimized"
      >
        <span className="gsx-k" style={{ color: "#e6ebf2" }}>
          Shooter's view
        </span>
        <button
          type="button"
          className="gsx-btn p"
          onClick={() => useExtras.setState({ cwMin: false })}
        >
          <ExtrasIcon kind="cw" size={15} />
          Back to sight picture
        </button>
        <button
          type="button"
          className="gsx-btn ghost"
          aria-label="Close co-witness view"
          onClick={() => useExtras.getState().close()}
        >
          <ExtrasIcon kind="x" size={16} />
        </button>
      </div>
    );
  const groups: Partial<Record<OpticCategory, TopOptic[]>> = {};
  for (const x of TOP_OPTICS) {
    if (x.cat !== "mag") {
      const g = groups[x.cat] || [];
      g.push(x);
      groups[x.cat] = g;
    }
  }
  const order = pistol ? ORDER_PISTOL : ORDER_RIFLE;
  const zooms = o.mag ? opticZooms(o.mag) : null;
  const mags = TOP_OPTICS.filter((x) => x.cat === "mag");
  const canMag = !o.mag && (o.cat === "dot" || o.cat === "holo");
  const dists = o.mag
    ? [50, 100, 200, 300, 500]
    : pistol
      ? [7, 15, 25, 50]
      : [15, 25, 50, 100];
  const availId = availableOpticId(def, o, "optic");
  const onBuild = !!availId && !!build && build.picks.optic === availId;
  const colour = dotColor(s.col);
  const colLbl = colour.label.toLowerCase();
  const tiers = o.tiers;
  const ret = o.ret.find((r) => r.id === s.ret) || o.ret[0];
  /** How well a price tier matches the reticle and colour picked; -1 rules it out. */
  const tierScore = (t: [string, string]) => {
    const l = t[0].toLowerCase();
    let sc = 0;
    const colorWords = /red|green|gold|amber/;
    if (colorWords.test(l)) {
      if (l.indexOf(colLbl) >= 0) sc += 2;
      else return -1;
    }
    const mrs = ret && (ret.k === "cdot" || /mrs/i.test(ret.n));
    if (/single/.test(l) && mrs) return -1;
    if (/mrs|multi/.test(l)) {
      if (mrs) sc += 2;
      else return -1;
    } else if (ret?.s && /moa/.test(l)) {
      if (l.indexOf(`${String(ret.s)} moa`) >= 0) sc += 2;
      else return -1;
    } else if (mrs && o.ret.length > 1 && /dot/.test(l)) return -1;
    return sc;
  };
  const scores = tiers.map(tierScore);
  const best = Math.max(...scores, 0);
  const mounts = mountsFor(o).length;
  const vz = s.vz || 1;
  return (
    <div
      className="gsx-modal"
      role="dialog"
      aria-modal="true"
      aria-label="Co-witness view"
    >
      <div className="gsx-dlg">
        <div className="gsx-hd">
          <h2>Co-witness view</h2>
          <button
            type="button"
            className="gsx-btn ghost"
            onClick={() => {
              useExtras.setState({ cwMin: true });
              try {
                useStore.getState().setView("shooter");
              } catch {
                // the camera stays where it is
              }
            }}
          >
            <ExtrasIcon kind="min" size={15} />
            See the 3D model
          </button>
          <button
            type="button"
            className="gsx-btn ghost"
            aria-label="Close"
            onClick={() => useExtras.getState().close()}
          >
            <ExtrasIcon kind="x" size={18} />
          </button>
        </div>
        <div className="gsx-cw">
          <div className="gsx-cw-view">
            <SightPicture
              o={o}
              s={s}
              plat={pistol ? "pistol" : "rifle"}
              uid="cw"
            />
            {/* biome-ignore lint/a11y/useSemanticElements: two zoom buttons and a readout grouped over the picture */}
            <div className="gsx-zoom" role="group" aria-label="View zoom">
              <button
                type="button"
                aria-label="Zoom in"
                disabled={vz >= VZ_MAX - 0.01}
                onClick={() =>
                  set({ vz: vzStep(useExtras.getState().cw.vz || 1, 1) })
                }
              >
                +
              </button>
              <span className="gsx-num">{`${vz.toFixed(1)}x`}</span>
              <button
                type="button"
                aria-label="Zoom out"
                disabled={vz <= VZ_MIN + 0.01}
                onClick={() =>
                  set({ vz: vzStep(useExtras.getState().cw.vz || 1, -1) })
                }
              >
                {"−"}
              </button>
            </div>
            <p className="gsx-cap">
              {`${o.b} ${o.n} · ${ret ? ret.n : ""} · ${colour.label} · target at ${s.dist} yd${
                o.mag ? ` · ${s.zoom}x` : s.magOn ? " · magnifier on" : ""
              }${s.light === "low" ? " · low light" : ""}. Drawn to scale from typical sizes and distances; the optic body, gun and hands are simplified drawings.`}
            </p>
          </div>
          <div className="gsx-cw-side">
            <div>
              <label className="gsx-k" htmlFor="gsx-cw-optic">
                Optic
              </label>
              <select
                id="gsx-cw-optic"
                className="gsx-sel"
                style={{ marginTop: "4px" }}
                value={o.id}
                onChange={(e) => {
                  const n = topOptic(e.target.value);
                  if (n)
                    set({
                      ...cowitnessInit(
                        n,
                        pistol,
                        s.magId ? topOptic(s.magId) : null,
                        s
                      ),
                      dist: n.mag ? 100 : s.dist > 100 ? 50 : s.dist,
                    });
                }}
              >
                {order
                  .filter((c) => groups[c])
                  .map((c) => (
                    <optgroup key={c} label={OPTIC_CATEGORY_LABELS[c]}>
                      {(groups[c] ?? [])
                        .slice()
                        .sort((a, b) => (a.pop || 99) - (b.pop || 99))
                        .map((x) => (
                          <option key={x.id} value={x.id}>
                            {`${x.b} ${x.n}${x.pop ? `  (#${x.pop})` : ""}`}
                          </option>
                        ))}
                    </optgroup>
                  ))}
              </select>
            </div>
            <ViewSettings s={s} set={set} />
            {o.ret.length ? (
              <div>
                <p className="gsx-k" style={{ marginBottom: "4px" }}>
                  {`Reticle${o.ret.length > 1 ? `s (${o.ret.length})` : ""}`}
                </p>
                <div className="gsx-chips">
                  {o.ret.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      className="gsx-chip"
                      aria-pressed={s.ret === r.id}
                      onClick={() => set({ ret: r.id })}
                    >
                      {r.n}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
            {o.col.length ? (
              <div>
                <p className="gsx-k" style={{ marginBottom: "4px" }}>
                  Colour
                </p>
                <div className="gsx-chips">
                  {o.col.map((c) => {
                    const C = DOT_COLORS[c];
                    return (
                      <button
                        key={c}
                        type="button"
                        className="gsx-chip"
                        aria-pressed={s.col === c}
                        onClick={() => set({ col: c })}
                      >
                        <span
                          className="gsx-sw"
                          style={{ background: C.hex, color: C.hex }}
                        />
                        {C.label}
                      </button>
                    );
                  })}
                </div>
                <p className="gsx-d" style={{ marginTop: "6px" }}>
                  {colour.note}
                </p>
              </div>
            ) : null}
            <IronSettings
              s={s}
              set={set}
              o={o}
              plat={pistol ? "pistol" : "rifle"}
              platId={def ? def.id : null}
              magOn={!!s.magOn}
            />
            {zooms ? (
              <div>
                <p className="gsx-k" style={{ marginBottom: "4px" }}>
                  Magnification
                </p>
                <div className="gsx-chips">
                  {zooms.map((z) => (
                    <button
                      key={z}
                      type="button"
                      className="gsx-chip"
                      aria-pressed={s.zoom === z}
                      onClick={() => set({ zoom: z })}
                    >
                      {`${z}x`}
                    </button>
                  ))}
                </div>
                {ret && ret.k === "ffp" ? (
                  <p className="gsx-d" style={{ marginTop: "6px" }}>
                    First focal plane: the reticle grows and shrinks with the
                    zoom, so holdovers stay true at every power.
                  </p>
                ) : null}
              </div>
            ) : null}
            {canMag ? (
              <div>
                <p className="gsx-k" style={{ marginBottom: "4px" }}>
                  Magnifier
                </p>
                <div className="gsx-chips">
                  <button
                    type="button"
                    className="gsx-chip"
                    aria-pressed={!s.magOn}
                    onClick={() => set({ magOn: false })}
                  >
                    Off
                  </button>
                  {mags.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      className="gsx-chip"
                      aria-pressed={s.magOn && s.magId === m.id}
                      onClick={() => set({ magOn: true, magId: m.id })}
                    >
                      {`${m.b} ${m.n} (${m.mag})`}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
            <div>
              <p className="gsx-k" style={{ marginBottom: "4px" }}>
                Target distance
              </p>
              <div className="gsx-chips">
                {dists.map((d) => (
                  <button
                    key={d}
                    type="button"
                    className="gsx-chip"
                    aria-pressed={s.dist === d}
                    onClick={() => set({ dist: d })}
                  >
                    {`${d} yd`}
                  </button>
                ))}
              </div>
              <p className="gsx-d" style={{ marginTop: "6px" }}>
                {`A full-size cardboard practice silhouette (18 in wide). ${
                  ret?.s
                    ? `At ${s.dist} yd a ${ret.s} MOA dot covers about ${(
                        (ret.s * 1.047 * s.dist) / 100
                      ).toFixed(2)} in of the target.`
                    : ""
                }`}
              </p>
            </div>
            <div className="gsx-card" style={{ padding: "10px 12px" }}>
              <p className="gsx-k">Price by version</p>
              {best > 0 ? (
                <p className="gsx-d" style={{ marginBottom: "4px" }}>
                  Highlighted: the version that matches the reticle and colour
                  you picked.
                </p>
              ) : null}
              {tiers.map((t, i) => (
                <div
                  key={t[0]}
                  className={`gsx-tier${best > 0 && scores[i] === best ? " hi" : ""}`}
                >
                  <span>{t[0]}</span>
                  <span className="gsx-num" style={{ whiteSpace: "nowrap" }}>
                    {t[1]}
                  </span>
                </div>
              ))}
              {o.why.length ? (
                <div style={{ marginTop: "8px" }}>
                  <p className="gsx-k">Why the prices differ</p>
                  {o.why.map((w) => (
                    <p key={w} className="gsx-d" style={{ marginTop: "4px" }}>
                      {PRICE_REASONS[w]}
                    </p>
                  ))}
                </div>
              ) : null}
              {o.note ? (
                <p className="gsx-d" style={{ marginTop: "6px" }}>
                  {o.note}
                </p>
              ) : null}
              <SourceList map={OPTIC_SOURCES} keys={o.src} />
            </div>
            <div className="gsx-card" style={{ padding: "10px 12px" }}>
              <p className="gsx-k">Specs</p>
              <p className="gsx-d">
                {[
                  o.oz != null
                    ? `Weight ${o.oz} oz${o.ozNote ? ` (${o.ozNote})` : ""}`
                    : "Weight not published by the maker",
                  o.em
                    ? o.em === "enclosed"
                      ? "Enclosed emitter"
                      : "Open emitter"
                    : null,
                  o.batt ? `Battery ${o.batt}` : null,
                  o.life || null,
                  `Footprint ${o.fp.map((f) => f.toUpperCase()).join(" / ")}`,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
              <button
                type="button"
                className="gsx-btn"
                style={{ marginTop: "8px" }}
                onClick={() =>
                  useExtras.getState().open("guide", { guideFocus: o.id })
                }
              >
                {`${mounts} compatible plates and mounts`}
              </button>
            </div>
            {availId ? (
              <button
                type="button"
                className="gsx-btn p"
                disabled={onBuild}
                onClick={() => useStore.getState().setPick("optic", availId)}
              >
                {onBuild ? "On your build" : "Put this optic on my build"}
              </button>
            ) : (
              <p className="gsx-d">
                This optic is not offered for this platform in the 3D catalog.
              </p>
            )}
            <p className="gsx-d" style={{ fontSize: "11px" }}>
              Optic bodies are simplified drawings, not the maker's design.
              Prices are what the cited sellers listed and change often.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
