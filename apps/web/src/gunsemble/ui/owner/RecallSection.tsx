"use client";

import { getFirearm } from "../../catalog";
import { niceDate, noticesFor } from "../../catalog/owner";
import {
  type MakerNotice,
  NOTICES_CHECKED,
} from "../../catalog/research/owner-data";
import type { Firearm } from "../../contracts";
import type { Build } from "../../types";
import { SectionTitle } from "../configurator/shared";
import { ExtrasIcon } from "../extras/common";
import { OwnerSources } from "./shared";

/**
 * "Maker safety notice" at the top of the build summary, when the maker has
 * posted a recall or safety notice for this model. Guns are outside the
 * Consumer Product Safety Commission's reach, so makers post their own.
 */
export function RecallBanner({ build }: { build: Build }) {
  const fa = getFirearm(build.firearmId) ?? null;
  const list = noticesFor(fa);
  if (!list.length || !fa) return null;
  return (
    <section aria-label="Maker safety notices">
      <SectionTitle>Maker safety notice</SectionTitle>
      {list.map((n) => (
        <NoticeCard key={n.id} n={n} fa={fa} />
      ))}
      <p className="gsx-own-note" style={{ marginTop: "6px" }}>
        {`Most notices cover only some serial numbers or build dates, so this does not mean your gun is affected. The maker's page is the final word; Gunsemble last read these on ${NOTICES_CHECKED}.`}
      </p>
      <OwnerSources keys={["cpsa"]} />
    </section>
  );
}

/** One maker notice: what can go wrong, what the maker asks, which guns it covers. */
export function NoticeCard({ n, fa }: { n: MakerNotice; fa: Firearm | null }) {
  const d = niceDate(n.d);
  return (
    <div className="gsx-own-alert" role="note">
      <h3>
        <ExtrasIcon kind="warn" size={16} />
        <span>{n.t}</span>
      </h3>
      <p className="gsx-d" style={{ marginTop: "4px" }}>
        <span className="gsx-own-pill">{n.k}</span>
        {(n.mk || fa?.brand) +
          (d ? ` · ${d}` : " · date not given on the maker's page")}
      </p>
      <p className="gsx-v" style={{ marginTop: "6px" }}>
        <span className="gsx-k">What can go wrong </span>
        {n.p}
      </p>
      <p className="gsx-v" style={{ marginTop: "4px" }}>
        <span className="gsx-k">What the maker asks </span>
        {n.a}
      </p>
      {n.r ? (
        <p className="gsx-d" style={{ marginTop: "4px" }}>
          {`Covers: ${n.r}`}
        </p>
      ) : (
        <p className="gsx-d" style={{ marginTop: "4px" }}>
          The maker gives no serial range: check your serial number on its page.
        </p>
      )}
      {n.note ? (
        <p className="gsx-own-note" style={{ marginTop: "4px" }}>
          {n.note}
        </p>
      ) : null}
      {!n.v ? (
        <p
          className="gsx-own-note"
          style={{ marginTop: "4px", color: "#f5b942" }}
        >
          Gunsemble could not read the maker's own page for this one, so the
          details come from a news report of the notice.
        </p>
      ) : null}
      <div className="gsx-own-btns">
        {n.u ? (
          <a
            className="gsx-btn p"
            href={n.u}
            target="_blank"
            rel="noopener noreferrer"
          >
            Check your serial on the maker's page
          </a>
        ) : null}
        {n.u2 ? (
          <a
            className="gsx-btn"
            href={n.u2}
            target="_blank"
            rel="noopener noreferrer"
          >
            Second source
          </a>
        ) : null}
      </div>
    </div>
  );
}
