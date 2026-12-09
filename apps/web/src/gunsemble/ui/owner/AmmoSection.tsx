"use client";

import { useMemo, useState } from "react";
import { getFirearm } from "../../catalog";
import { optionLength } from "../../catalog/factory";
import {
  AMMO_RULES,
  ballisticKey,
  barrelInches,
  cartridge,
  cartridgeInText,
  chamberOf,
  freeRecoil,
  type Household,
  household,
  inches,
  muzzleEnergy,
  noticeLine,
  num0,
  num1,
  velocityAt,
} from "../../catalog/owner";
import { CARTRIDGES } from "../../catalog/research/owner-data";
import type { BuildWeight } from "../../catalog/weights";
import { beadOnly } from "../../catalog/zero";
import { useExtras } from "../../state/extras";
import { useLibrary } from "../../state/library";
import { useStore } from "../../state/store";
import type { Build, PlatformDef } from "../../types";
import { SectionTitle } from "../configurator/shared";
import { ExtrasIcon } from "../extras/common";
import { openZeroCard } from "./openZero";
import { OwnerSources } from "./shared";

/** Barrel families whose speeds compare: .223 and 5.56, .308 and 7.62 NATO. */
const family = (k: string) =>
  k === "223rem" || k === "223wylde" || k === "556nato"
    ? "556"
    : k === "762nato" || k === "308win"
      ? "308"
      : k;

/** The build's code, or null. */
function codeNow(): string | null {
  try {
    return useStore.getState().code();
  } catch {
    return null;
  }
}

/**
 * "Ammo and performance" in the build summary: the chamber and what SAAMI
 * says about it, risky mixes with the saved builds, and speed, energy and
 * recoil for a load at this barrel length and weight. Opens the zero card
 * and the owner file.
 */
export function AmmoSection({
  def,
  build,
  wt,
}: {
  def: PlatformDef;
  build: Build;
  wt: BuildWeight | null;
}) {
  const picks = useExtras((s) => s.cartPick);
  const loadSel = useExtras((s) => s.ammoLoad);
  const saved = useLibrary((s) => s.builds);
  const [showHow, setShowHow] = useState(false);
  const ch = useMemo(() => {
    try {
      return chamberOf(def, build, picks);
    } catch {
      return null;
    }
  }, [def, build, picks]);
  const code = codeNow();
  const hh = useMemo(
    () => household(ch ? ch.key : null, code, saved),
    [ch, code, saved]
  );
  if (!ch) return null;
  const fa = ch.fa || getFirearm(build.firearmId) || null;
  const c = cartridge(ch.key);
  const bc = ch.key ? cartridge(ballisticKey(ch.key)) : null;
  const rules = (ch.key && AMMO_RULES[ch.key]) || {};
  const loads = bc ? bc.loads : [];
  const L = loads.find((l) => l.id === loadSel) || loads[0] || null;
  const bbl = barrelInches(def, build, fa);
  const key = ch.key || "";
  const vel = L ? velocityAt(key, L, bbl) : null;
  const gunOz = wt ? wt.loaded || wt.total : null;
  const gunLb = gunOz ? gunOz / 16 : null;
  const rec = vel && gunLb ? freeRecoil(key, L, vel.v, gunLb) : null;
  const facRec =
    vel &&
    wt &&
    wt.basis === "factory" &&
    wt.factoryOz &&
    Math.abs(wt.delta) > 0.5
      ? freeRecoil(
          key,
          L,
          vel.v,
          (wt.factoryOz + (wt.loaded ? wt.loaded - wt.total : 0)) / 16
        )
      : null;
  let srcKeys: (string | undefined)[] = [];
  const part = ch.part;
  const from =
    ch.from === "barrel" && part
      ? `from the barrel on this build: ${(
          (part.brand && !/^factory$/i.test(part.brand)
            ? `${part.brand} `
            : "") + part.name
        ).replace(/[.\s]+$/, "")}`
      : ch.from === "listing" && fa
        ? `from the ${fa.brand} ${fa.model} listing`
        : ch.from === "name" && fa
          ? `from the ${fa.brand} ${fa.model} listing's name`
          : ch.from === "owner"
            ? "you picked this; match it to your barrel's marking"
            : ch.from === "platform"
              ? `Gunsemble's ${def.name || def.id} parts are built for it`
              : "";
  const setPick = (k: string) => {
    const m = { ...(useExtras.getState().cartPick || {}) };
    m[fa?.id || def.id] = k || null;
    useExtras.setState({ cartPick: m, ammoLoad: null });
  };

  // speeds at the barrel lengths this platform offers for the same cartridge
  let lens: number[] = [];
  const bslot = def.slots.find((s) => s.id === "barrel" || s.id === "barrels");
  if (bslot && L && vel) {
    // an AR barrel that names no cartridge is a 5.56/.223 barrel
    const same = (o: (typeof bslot.options)[number]) => {
      const k2 = o.p?.cal === "300blk" ? "300blk" : cartridgeInText(o.name);
      return k2
        ? family(k2) === family(key)
        : !(def.id === "ar15" && key === "300blk");
    };
    for (const o of bslot.options) {
      const l = optionLength(o);
      if (l != null && !lens.includes(l) && same(o)) lens.push(l);
    }
    lens.sort((a, b) => a - b);
    if (lens.length > 6) {
      const keep = [lens[0], lens[lens.length - 1]];
      const step = (lens.length - 1) / 5;
      for (let i = 1; i < 5; i++) keep.push(lens[Math.round(i * step)]);
      if (bbl != null) keep.push(bbl);
      lens = lens.filter((l) => keep.includes(l));
    }
  }
  // a chip only where a published figure moves the speed with length
  lens = lens.filter((l) => {
    const x = L ? velocityAt(key, L, l) : null;
    return x && x.how !== "none";
  });
  if (vel) srcKeys = srcKeys.concat(vel.src);
  if (L?.bcSrc) srcKeys.push(L.bcSrc);
  if (rec) srcKeys.push(rec.ref.src, "saamiRecoil");
  const howTxt = !vel
    ? null
    : vel.how === "same"
      ? "the maker's figure from a barrel this length"
      : vel.how === "k"
        ? `about ${bc?.k} fps per inch from the ${L?.bbl} in test barrel`
        : vel.how === "curve"
          ? `a published 5.56 barrel-length table, from the ${L?.bbl} in figure`
          : vel.how === "carbine"
            ? `the published ${bc?.long?.len} in carbine figure`
            : vel.how === "between"
              ? `between the published handgun and ${bc?.long?.len} in carbine figures`
              : `no sourced figure for barrel length, so this is the ${
                  L?.bbl ? `${L.bbl} in test-barrel` : "maker's"
                } speed`;
  const rl = noticeLine(fa);
  const bead = beadOnly(def, build);
  // the rules' and the household warnings' sources, in the order shown
  for (const r of rules.also || []) srcKeys.push(r[1]);
  for (const r of rules.never || []) srcKeys.push(r[1]);
  for (const r of rules.note || []) srcKeys.push(r[1]);
  if (ch.key && hh.saved)
    for (const x of hh.mixes) for (const k of x.m.src) srcKeys.push(k);
  const rlLvl = rl
    ? rl.lvl === "ok"
      ? "ok"
      : rl.lvl === "bad"
        ? "bad"
        : "info"
    : "info";
  return (
    <section aria-label="Ammo and performance">
      <SectionTitle>Ammo and performance</SectionTitle>
      <div className="gsx-card" style={{ padding: "12px" }}>
        <p className="gsx-k">Chambered for</p>
        {ch.key ? (
          <p className="gsx-v" style={{ fontSize: "15px", fontWeight: 600 }}>
            {c?.n}
          </p>
        ) : (
          <p className="gsx-v">
            {ch.fa ? "Not recorded for this listing" : "Not set for this build"}
          </p>
        )}
        {ch.key ? <p className="gsx-d">{`${from}.`}</p> : null}
        {ch.from === "unknown" || ch.from === "owner" ? (
          <div style={{ marginTop: "8px" }}>
            <label className="gsx-d gsx-own-lbl" htmlFor="gsx-cart-pick">
              Pick the cartridge marked on your barrel or slide to see speed,
              recoil and a zero card:
            </label>
            <select
              id="gsx-cart-pick"
              className="gsx-sel"
              value={ch.key || ""}
              onChange={(e) => setPick(e.target.value)}
            >
              <option value="">Choose a cartridge</option>
              {Object.keys(CARTRIDGES)
                .sort((a, b) => CARTRIDGES[a].n.localeCompare(CARTRIDGES[b].n))
                .map((k) => (
                  <option key={k} value={k}>
                    {CARTRIDGES[k].n}
                  </option>
                ))}
            </select>
          </div>
        ) : null}
        {ch.key && c ? (
          <div className="gsx-own-list">
            <div className="gsx-item">
              <ExtrasIcon kind="ok" size={15} />
              <div>
                <p className="gsx-v">
                  {`Fire only ${c.n}${
                    c.aka?.length ? ` (${c.aka.slice(0, 2).join(", ")})` : ""
                  } or what the maker's manual lists.`}
                </p>
                <p className="gsx-d">
                  SAAMI: match the headstamp on the case to the marking on the
                  barrel. A round that fits is not safe because it fits.
                </p>
              </div>
            </div>
            {(rules.also || []).map((r) => (
              <div key={r[0]} className="gsx-item">
                <ExtrasIcon kind="ok" size={15} />
                <div>
                  <p className="gsx-v">{`Also fires: ${r[0]}`}</p>
                  <p className="gsx-d">
                    {r[2] ||
                      "SAAMI lists this as generally safe in this chamber."}
                  </p>
                </div>
              </div>
            ))}
            {(rules.never || []).map((r) => (
              <div key={r[0]} className="gsx-item bad">
                <span className="gsx-lvl-bad">
                  <ExtrasIcon kind="bad" size={15} />
                </span>
                <div>
                  <p className="gsx-v">{`Never: ${r[0]}`}</p>
                  <p className="gsx-d">{r[2]}</p>
                </div>
              </div>
            ))}
            {(rules.note || []).map((r) => (
              <div key={r[0]} className="gsx-item warn">
                <span className="gsx-lvl-warn">
                  <ExtrasIcon kind="warn" size={15} />
                </span>
                <div>
                  <p className="gsx-v">{r[0]}</p>
                  <p className="gsx-d">{r[2]}</p>
                </div>
              </div>
            ))}
          </div>
        ) : null}
        {ch.key ? <HouseholdCheck hh={hh} /> : null}
        {L && vel ? (
          <div style={{ marginTop: "12px" }}>
            <label className="gsx-k gsx-own-lbl" htmlFor="gsx-load">
              Load
            </label>
            <select
              id="gsx-load"
              className="gsx-sel"
              value={L.id}
              onChange={(e) => useExtras.setState({ ammoLoad: e.target.value })}
            >
              {loads.map((l) => (
                <option key={l.id} value={l.id}>
                  {`${l.l} · ${num0(l.v)} fps${l.bbl ? ` from ${l.bbl} in` : ""}`}
                </option>
              ))}
            </select>
            <div className="gsx-own-grid">
              <div className="gsx-own-stat">
                <b>{num0(vel.v)}</b>
                <span>
                  {vel.how === "none" && L.bbl
                    ? `fps from the ${L.bbl} in test barrel`
                    : `fps at this ${bbl != null ? `${inches(bbl)} in ` : ""}barrel (est.)`}
                </span>
              </div>
              <div className="gsx-own-stat">
                <b>{num0(muzzleEnergy(L.w, vel.v))}</b>
                <span>ft-lb at the muzzle</span>
              </div>
              <div className="gsx-own-stat">
                <b>{rec ? num1(rec.e) : "—"}</b>
                <span>
                  {rec
                    ? `ft-lb free recoil at ${num1(gunLb)} lb${wt?.loaded ? " loaded" : ""}`
                    : "no published recoil figure"}
                </span>
              </div>
            </div>
            {facRec && rec ? (
              <p className="gsx-d" style={{ marginTop: "6px" }}>
                {`At the factory weight it would be about ${num1(facRec.e)} ft-lb: your parts ${
                  rec.e < facRec.e ? "take off " : "add "
                }${num0(Math.abs((100 * (rec.e - facRec.e)) / facRec.e))}% of the recoil.`}
              </p>
            ) : null}
            {vel.how === "none" && L.bbl && bbl != null && bbl < L.bbl - 1 ? (
              <p className="gsx-d" style={{ marginTop: "6px" }}>
                {`No published speed-per-inch figure for this cartridge, so this is the ${L.bbl} in test-barrel speed. This barrel is ${inches(
                  L.bbl - bbl
                )} in shorter, so expect less.`}
              </p>
            ) : null}
            {lens.length > 1 ? (
              <div style={{ marginTop: "8px" }}>
                <p className="gsx-own-k2">
                  Speed by barrel length (barrels offered here)
                </p>
                <div className="gsx-chips">
                  {lens.map((l) => {
                    const x = velocityAt(key, L, l);
                    const cur = bbl != null && Math.abs(l - bbl) < 0.01;
                    return (
                      // biome-ignore lint/a11y/useAriaPropsSupportedByRole: a read-only chip; aria-pressed marks this build's barrel, as the chip styles expect
                      <span
                        key={l}
                        className="gsx-chip"
                        aria-pressed={cur}
                        style={{ cursor: "default" }}
                      >
                        {`${inches(l)} in: `}
                        <span className="gsx-num">{num0(x?.v)}</span>
                      </span>
                    );
                  })}
                </div>
              </div>
            ) : null}
            <button
              type="button"
              className="gsx-btn ghost"
              style={{
                marginTop: "6px",
                width: "100%",
                justifyContent: "space-between",
              }}
              aria-expanded={showHow}
              onClick={() => setShowHow(!showHow)}
            >
              <span>How these numbers are worked out</span>
              <span aria-hidden="true">{showHow ? "▴" : "▾"}</span>
            </button>
            {showHow ? (
              <div className="gsx-own-note" style={{ padding: "0 4px" }}>
                <p>
                  {`Speed: ${num0(L.v)} fps is the published figure${
                    L.bbl
                      ? ` from a ${L.bbl} in test barrel${
                          L.vent ? " (vented, as revolver makers test)" : ""
                        }`
                      : ""
                  }${
                    L.vSrc === "saamiRifle"
                      ? " (SAAMI's nominal speed, measured 15 ft from the muzzle)"
                      : ""
                  }. For this barrel: ${howTxt}. Real guns vary by 50 fps or more, so a chronograph beats any estimate.`}
                </p>
                <p style={{ marginTop: "4px" }}>
                  Energy: bullet weight times speed squared, divided by 450,437.
                </p>
                {rec ? (
                  <p style={{ marginTop: "4px" }}>
                    {`Recoil: scaled from a published figure (${rec.ref.w} gr at ${num0(
                      rec.ref.v
                    )} fps in a ${rec.ref.lb} lb gun: ${rec.ref.e} ft-lb${
                      rec.ref.row ? `, ${rec.ref.row}` : ""
                    }) by momentum squared over gun weight, as in SAAMI's recoil formula. A muzzle brake or suppressor changes felt recoil, which this does not model.`}
                  </p>
                ) : (
                  <p style={{ marginTop: "4px" }}>
                    Recoil: no published free-recoil figure was found for this
                    cartridge, so none is shown.
                  </p>
                )}
              </div>
            ) : null}
          </div>
        ) : ch.key && !L ? (
          <p className="gsx-d" style={{ marginTop: "10px" }}>
            {`No sourced load data for ${c?.n} yet, so speed and the zero card are not shown.`}
          </p>
        ) : null}
        {rl ? (
          <p
            className={`gsx-d gsx-lvl-${rlLvl}`}
            style={{
              marginTop: "10px",
              display: "flex",
              gap: "6px",
              alignItems: "flex-start",
            }}
          >
            <ExtrasIcon kind={rlLvl} size={14} />
            <span>
              <span style={{ color: "#b4bfcd" }}>Recall check: </span>
              {rl.t}
              {rl.u ? (
                <>
                  {" "}
                  <a
                    className="gsx-link"
                    href={rl.u}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Maker's page
                  </a>
                </>
              ) : null}
            </span>
          </p>
        ) : null}
        {L && vel && bead ? (
          <p className="gsx-own-note" style={{ marginTop: "10px" }}>
            No zero card for a bead: a bead can't be adjusted, so there is no
            zero to set. Shoot it at paper to see where it hits compared with
            the bead.
          </p>
        ) : null}
        <div className="gsx-own-btns">
          {L && vel && !bead ? (
            <button type="button" className="gsx-btn p" onClick={openZeroCard}>
              <ExtrasIcon kind="cw" size={15} />
              Zero and holdover card
            </button>
          ) : null}
          <button
            type="button"
            className="gsx-btn"
            onClick={() => useExtras.getState().open("owner")}
          >
            Owner file
          </button>
        </div>
        <OwnerSources keys={srcKeys} />
      </div>
    </section>
  );
}

/** "Across your saved builds": mixes SAAMI warns about between this build and the others. */
function HouseholdCheck({ hh }: { hh: Household }) {
  const keys = Object.keys(hh.keys);
  if (!hh.saved)
    return (
      <p className="gsx-own-note" style={{ marginTop: "8px" }}>
        Save your other guns as builds and this check also looks for dangerous
        ammunition mix-ups between them.
      </p>
    );
  return (
    <div style={{ marginTop: "10px" }}>
      <p className="gsx-own-k2">Across your saved builds</p>
      {hh.mixes.length ? (
        hh.mixes.map((x, i) => (
          <div
            key={x.m.t}
            className={`gsx-item ${x.m.lvl === "bad" ? "bad" : "warn"}`}
            style={{ marginTop: i ? "6px" : 0 }}
          >
            <span
              className={x.m.lvl === "bad" ? "gsx-lvl-bad" : "gsx-lvl-warn"}
            >
              <ExtrasIcon kind={x.m.lvl === "bad" ? "bad" : "warn"} size={15} />
            </span>
            <div>
              <p className="gsx-v" style={{ fontWeight: 600 }}>
                {x.m.t}
              </p>
              <p className="gsx-d">{x.m.d}</p>
              <p className="gsx-own-note">
                {`Saved: ${x.who.slice(0, 4).join(", ")}${
                  x.who.length > 4 ? ` and ${x.who.length - 4} more` : ""
                }`}
              </p>
            </div>
          </div>
        ))
      ) : (
        <p className="gsx-d">
          {`No risky mixes found between this build and your ${hh.saved} saved build${
            hh.saved > 1 ? "s" : ""
          }.`}
        </p>
      )}
      {keys.length ? (
        <p className="gsx-own-note" style={{ marginTop: "4px" }}>
          {`Chambers saved: ${keys
            .map((k) => {
              const c = cartridge(k);
              return (
                (c ? c.n : k) +
                (hh.keys[k].length > 1 ? ` ×${hh.keys[k].length}` : "")
              );
            })
            .join(", ")}.`}
        </p>
      ) : null}
    </div>
  );
}
