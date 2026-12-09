"use client";

import { slotOption } from "../../catalog/factory";
import {
  MOUNT_SOURCES,
  MOUNT_SYSTEM_LABELS,
  type OpticMount,
} from "../../catalog/research/optic-mounts";
import { DOT_COLORS, type TopOptic } from "../../catalog/research/top-optics";
import {
  type MountingSystem,
  mountSystemFor,
  mountsFor,
  topOpticFor,
} from "../../catalog/topOptics";
import type { Firearm } from "../../contracts";
import { useExtras } from "../../state/extras";
import type { Build, PlatformDef } from "../../types";
import { SectionTitle } from "../configurator/shared";
import { openCowitness } from "../cowitness/launch";
import { ExtrasIcon, fmtUsd, SourceList } from "./common";

export const COWITNESS_LABELS: Record<TopOptic["cw"], string> = {
  abs: "Absolute co-witness",
  lower: "Lower 1/3 co-witness",
  none: "No iron sights",
  mag: "Magnified: no co-witness",
};

function Plate({ m, cur }: { m: OpticMount; cur?: boolean }) {
  return (
    <div className={`gsx-plate${cur ? " cur" : ""}`}>
      <p className="gsx-v" style={{ fontWeight: 500 }}>
        {`${m.m} ${m.n}`}
      </p>
      <p className="gsx-d">
        {[
          MOUNT_SYSTEM_LABELS[m.sys] || m.sys,
          m.mat,
          m.h ? `Height ${m.h}` : null,
        ]
          .filter(Boolean)
          .join(" · ")}
      </p>
      <p className="gsx-d gsx-num" style={{ color: "#b4bfcd" }}>
        {`${
          m.oz != null
            ? `${m.oz} oz`
            : m.ozEst != null
              ? `About ${m.ozEst} oz (estimate; the maker does not publish a weight)`
              : "Weight not published"
        } · ${fmtUsd(m.usd)}`}
      </p>
      {m.note ? <p className="gsx-d">{m.note}</p> : null}
      <SourceList map={MOUNT_SOURCES} keys={[m.s]} />
    </div>
  );
}

/** Plates and mounts that fit an optic, the ones for this firearm first. */
export function PlateList({
  o,
  sys,
}: {
  o: TopOptic;
  sys: MountingSystem | null;
}) {
  const list = mountsFor(o);
  const mine = sys?.sys ? list.filter((m) => m.sys === sys.sys) : [];
  const rest = list.filter((m) => !mine.includes(m));
  const groups = new Map<string, OpticMount[]>();
  for (const m of rest) {
    const g = groups.get(m.sys);
    if (g) g.push(m);
    else groups.set(m.sys, [m]);
  }
  return (
    <div>
      <p className="gsx-d" style={{ marginBottom: "6px" }}>
        {`${list.length} plates and mounts fit the ${o.b} ${o.n} (${o.fp
          .map((f) => f.toUpperCase())
          .join(" / ")} footprint).`}
      </p>
      {mine.length && sys ? (
        <div style={{ marginBottom: "10px" }}>
          <p
            className="gsx-k"
            style={{ marginBottom: "4px", color: "#3ddc97" }}
          >
            {`For your firearm: ${sys.label}`}
          </p>
          <div className="gsx-grid2">
            {mine.map((m) => (
              <Plate key={m.id} m={m} cur />
            ))}
          </div>
        </div>
      ) : sys?.direct && o.fp.some((f) => sys.direct?.includes(f)) ? (
        <p
          className="gsx-lvl-ok"
          style={{ fontSize: "12.5px", marginBottom: "8px" }}
        >
          Your firearm's slide is cut for this footprint, so no plate is needed.
        </p>
      ) : null}
      {[...groups].map(([g, ms]) => (
        <div key={g} style={{ marginBottom: "10px" }}>
          <p className="gsx-k" style={{ marginBottom: "4px" }}>
            {MOUNT_SYSTEM_LABELS[g as OpticMount["sys"]] || g}
          </p>
          <div className="gsx-grid2">
            {ms.map((m) => (
              <Plate key={m.id} m={m} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/** "Optic and mounting" in the build summary. */
export function MountingSection({
  def,
  build,
  fa,
}: {
  def: PlatformDef;
  build: Build;
  fa: Firearm | null | undefined;
}) {
  const od = topOpticFor(slotOption(def, build, "optic"));
  const sys = mountSystemFor(def, fa);
  if (!def.slots.some((s) => s.id === "optic")) return null;
  return (
    <section aria-label="Optic and mounting">
      <SectionTitle>Optic and mounting</SectionTitle>
      <div className="gsx-card" style={{ padding: "10px 12px" }}>
        <p className="gsx-k">Mounting system</p>
        <p className="gsx-v">{sys ? sys.label : "—"}</p>
        {sys?.none ? (
          <p className="gsx-d">
            This model has no factory optic cut. An optic needs a version of the
            gun that is cut for one, or a rear-sight dovetail mount where one is
            listed.
          </p>
        ) : null}
        {od ? (
          <div style={{ marginTop: "8px" }}>
            <p className="gsx-k">Optic on this build</p>
            <p className="gsx-v">
              {`${od.b} ${od.n}${od.oz != null ? ` · ${od.oz} oz` : ""}`}
            </p>
            <p className="gsx-d">
              {`${COWITNESS_LABELS[od.cw]} · ${od.ret.length} reticle option${
                od.ret.length === 1 ? "" : "s"
              } · ${od.col.map((c) => DOT_COLORS[c].label).join(" or ")}`}
            </p>
            <div style={{ marginTop: "10px" }}>
              <PlateList o={od} sys={sys} />
            </div>
          </div>
        ) : (
          <p className="gsx-d" style={{ marginTop: "8px" }}>
            No optic on this build. Open the optics guide to see the top 50
            optics and the plates and mounts that fit each one.
          </p>
        )}
        <div
          style={{
            display: "flex",
            gap: "8px",
            flexWrap: "wrap",
            marginTop: "10px",
          }}
        >
          <button
            type="button"
            className="gsx-btn p"
            onClick={() => openCowitness()}
          >
            <ExtrasIcon kind="cw" size={15} />
            Co-witness view
          </button>
          <button
            type="button"
            className="gsx-btn"
            onClick={() =>
              useExtras
                .getState()
                .open("guide", { guideFocus: od ? od.id : null })
            }
          >
            Optics guide: top 50 and plates
          </button>
        </div>
      </div>
    </section>
  );
}
