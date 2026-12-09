"use client";

import { useMemo, useState } from "react";
import {
  barrelInches,
  cartridge,
  chamberOf,
  inches,
  noticeLine,
  noticesFor,
  num0,
} from "../../catalog/owner";
import {
  batteryCalendar,
  fileSlug,
  type OwnerRecord,
  ownerFileHtml,
  ownerParts,
  ownerRecordKey,
  priceText,
  readOwnerRecords,
  saveOwnerRecord,
  valueNote,
} from "../../catalog/ownerFile";
import { OWNER_SOURCES } from "../../catalog/research/owner-data";
import type { Firearm } from "../../contracts";
import { useExtras } from "../../state/extras";
import { useLibrary } from "../../state/library";
import { useStore } from "../../state/store";
import { ExtrasIcon } from "../extras/common";
import { NoticeCard } from "./RecallSection";
import { OwnerSources, saveWithMessage, useEscapeToClose } from "./shared";

/** The maker's page for a firearm, when its record carries one. */
const makerPage = (fa: Firearm | null) =>
  (fa as (Firearm & { url?: string }) | null)?.url ?? null;

function codeNow(): string {
  try {
    return useStore.getState().code() || "";
  } catch {
    return "";
  }
}

type RecordField = keyof OwnerRecord;

/**
 * The owner file: serial number and purchase records kept only in this
 * browser, the build's parts and value, its batteries with calendar
 * reminders, and the maker's notices, saved as a page to print or keep.
 */
export default function OwnerPanel() {
  const def = useStore((s) => s.def);
  const build = useStore((s) => s.build);
  const picks = useExtras((s) => s.cartPick);
  useEscapeToClose();
  const close = () => useExtras.getState().close();
  const key = useMemo(
    () =>
      def && build
        ? ownerRecordKey(def, build, codeNow(), useLibrary.getState().builds)
        : null,
    [def, build]
  );
  const [rec, setRec] = useState<OwnerRecord>(() =>
    key ? readOwnerRecords()[key] || {} : {}
  );
  const [withSerial, setWithSerial] = useState(true);
  const [months, setMonths] = useState(12);
  const [msg, setMsg] = useState("");
  const [stored, setStored] = useState(true);
  const parts = useMemo(() => {
    try {
      return def && build ? ownerParts(def, build) : null;
    } catch {
      return null;
    }
  }, [def, build]);
  if (!def || !build || !parts) return null;
  const fa = parts.fa;
  const title = fa ? `${fa.brand} ${fa.model}` : `${def.name || def.id} build`;
  const ch = chamberOf(def, build, picks);
  const cart = ch?.key ? cartridge(ch.key) : null;
  const bbl = barrelInches(def, build, fa);
  const sub = [
    cart ? cart.n : null,
    bbl != null ? `${inches(bbl)} in barrel` : null,
  ]
    .filter(Boolean)
    .join(" · ");
  const recalls = noticesFor(fa);
  const rl = noticeLine(fa);
  const upd = (k: RecordField, v: string) => {
    const n = { ...rec, [k]: v };
    setRec(n);
    setStored(key ? saveOwnerRecord(key, n) : false);
  };
  const code = codeNow();
  const download = () => {
    const html = ownerFileHtml({
      title,
      sub,
      rec,
      withSerial,
      parts,
      recalls,
      recallLine: rl,
      code,
      makerUrl: makerPage(fa),
    });
    saveWithMessage(
      `owner-file-${fileSlug(title)}.html`,
      new Blob([html], { type: "text/html" }),
      "Owner file saved. Open it in a browser to print it or save it as a PDF.",
      setMsg
    );
  };
  const reminders = () => {
    if (!parts.bats.length) return;
    saveWithMessage(
      `battery-reminders-${fileSlug(title)}.ics`,
      new Blob([batteryCalendar(parts.bats, months, title)], {
        type: "text/calendar",
      }),
      "Reminder file saved. Open it to add the reminders to your calendar.",
      setMsg
    );
  };
  const field = (k: RecordField, label: string, type = "text", ph = "") => (
    <div>
      <label className="gsx-k gsx-own-lbl" htmlFor={`gsx-o-${k}`}>
        {label}
      </label>
      <input
        id={`gsx-o-${k}`}
        className="gsx-own-in"
        type={type}
        placeholder={ph}
        autoComplete="off"
        value={rec[k] || ""}
        onChange={(e) => upd(k, e.target.value.slice(0, 200))}
      />
    </div>
  );
  const page = makerPage(fa);
  return (
    <div
      className="gsx-modal"
      role="dialog"
      aria-modal="true"
      aria-label="Owner file"
    >
      <div className="gsx-dlg" style={{ maxWidth: "1060px" }}>
        <div className="gsx-hd">
          <h2>Owner file</h2>
          <button
            type="button"
            className="gsx-btn ghost"
            aria-label="Close"
            onClick={close}
          >
            <ExtrasIcon kind="x" size={18} />
          </button>
        </div>
        <div className="gsx-own-body">
          <div className="gsx-own-side">
            <div>
              <p className="gsx-k">Gun</p>
              <p
                className="gsx-v"
                style={{ fontSize: "15px", fontWeight: 600 }}
              >
                {title}
              </p>
              {sub ? <p className="gsx-d">{sub}</p> : null}
            </div>
            <div
              className="gsx-card"
              style={{
                padding: "10px 12px",
                display: "flex",
                flexDirection: "column",
                gap: "8px",
              }}
            >
              <p className="gsx-k">My records</p>
              {field(
                "serial",
                "Serial number",
                "text",
                "As stamped on the frame"
              )}
              <div className="gsx-own-row2">
                {field("date", "Bought on", "date")}
                {field("paid", "Price paid", "text", "$")}
              </div>
              {field("from", "Bought from", "text", "Store or seller")}
              {field("notes", "Notes", "text", "Anything else worth keeping")}
              <p className="gsx-own-note">
                {stored
                  ? "Kept only in this browser on this device. It is never added to share links, saved-build codes or profile exports."
                  : "This browser is not letting Gunsemble keep these records, so they will be lost when you close this. Save the file below instead."}
              </p>
              <p className="gsx-own-note">
                {
                  "A list of serial numbers helps police if a gun is stolen. ATF publishes a form for this: "
                }
                <a
                  className="gsx-link"
                  href={OWNER_SOURCES.atfRecord.u}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  ATF P 3312.8
                </a>
                .
              </p>
            </div>
            <div className="gsx-card" style={{ padding: "10px 12px" }}>
              <p className="gsx-k">Save a copy</p>
              <label
                className="gsx-d"
                style={{
                  display: "flex",
                  gap: "8px",
                  alignItems: "center",
                  marginTop: "6px",
                }}
              >
                <input
                  type="checkbox"
                  checked={withSerial}
                  onChange={(e) => setWithSerial(e.target.checked)}
                />
                Include my serial number in the file
              </label>
              <button
                type="button"
                className="gsx-btn p"
                style={{ width: "100%", marginTop: "8px" }}
                onClick={download}
              >
                Save owner file
              </button>
              <p className="gsx-own-note" style={{ marginTop: "6px" }}>
                A web page you can open on any device, print, or save as a PDF.
              </p>
              {msg ? (
                // biome-ignore lint/a11y/useSemanticElements: the save result, a line of text like the rest of the panel
                <p className="gsx-d" role="status" style={{ marginTop: "6px" }}>
                  {msg}
                </p>
              ) : null}
            </div>
          </div>
          <div className="gsx-own-main">
            <div className="gsx-card">
              <div
                style={{
                  padding: "10px 12px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "baseline",
                  gap: "10px",
                  flexWrap: "wrap",
                }}
              >
                <p className="gsx-k">Parts and value</p>
                {parts.value > 0 ? (
                  <p>
                    <span
                      className="gsx-num"
                      style={{
                        fontSize: "20px",
                        fontWeight: 600,
                        color: "var(--gs-accent,#2e9bff)",
                      }}
                    >
                      {`$${num0(parts.value)}`}
                    </span>
                    <span className="gsx-d">
                      {parts.noGunPrice ? " in added parts" : " estimated"}
                    </span>
                  </p>
                ) : (
                  <p className="gsx-d">No price on file</p>
                )}
              </div>
              <div
                className="gsx-own-tw"
                style={{
                  border: 0,
                  borderTop: "1px solid #1a212a",
                  borderRadius: 0,
                }}
              >
                <table className="gsx-tbl">
                  <thead>
                    <tr>
                      <th>Part</th>
                      <th>Item</th>
                      <th />
                      <th>Price</th>
                    </tr>
                  </thead>
                  <tbody>
                    {fa ? (
                      <tr>
                        <td>Firearm</td>
                        <td style={{ whiteSpace: "normal" }}>{title}</td>
                        <td>
                          <span className="gsx-tag f">As shipped</span>
                        </td>
                        <td className="gsx-num">
                          {parts.gunMsrp
                            ? `$${num0(parts.gunMsrp)} MSRP`
                            : "not on file"}
                        </td>
                      </tr>
                    ) : null}
                    {!fa && parts.base != null ? (
                      <tr>
                        <td>Base</td>
                        <td style={{ whiteSpace: "normal" }}>
                          Receiver or frame and small parts
                        </td>
                        <td />
                        <td className="gsx-num">{`$${num0(parts.base)} sample`}</td>
                      </tr>
                    ) : null}
                    {parts.rows.map((r) => (
                      <tr key={r.slot}>
                        <td>{r.slot}</td>
                        <td style={{ whiteSpace: "normal" }}>{r.name}</td>
                        <td>
                          <span className={`gsx-tag ${r.stock ? "f" : "a"}`}>
                            {r.stock ? "Factory" : fa ? "Aftermarket" : "Part"}
                          </span>
                        </td>
                        <td className="gsx-num">{priceText(r)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="gsx-own-note" style={{ padding: "8px 12px" }}>
                {valueNote(parts)}
              </p>
            </div>
            <div className="gsx-card" style={{ padding: "10px 12px" }}>
              <p className="gsx-k">Batteries</p>
              {parts.bats.length ? (
                <>
                  {parts.bats.map((b) => (
                    <div
                      key={`${b.part}|${b.batt}`}
                      className="gsx-row"
                      style={{ padding: "8px 0" }}
                    >
                      <div style={{ flex: 1 }}>
                        <p className="gsx-v">{b.part}</p>
                        <p className="gsx-d">
                          {b.batt + (b.life ? ` · ${b.life}` : "")}
                        </p>
                      </div>
                    </div>
                  ))}
                  <div
                    style={{
                      display: "flex",
                      gap: "8px",
                      alignItems: "center",
                      flexWrap: "wrap",
                      marginTop: "6px",
                    }}
                  >
                    <span className="gsx-d">Remind me to check them every</span>
                    <div className="gsx-chips">
                      {[6, 12].map((m) => (
                        <button
                          key={m}
                          type="button"
                          className="gsx-chip"
                          aria-pressed={months === m}
                          onClick={() => setMonths(m)}
                        >
                          {`${m} months`}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      className="gsx-btn"
                      onClick={reminders}
                    >
                      Add reminders to my calendar
                    </button>
                  </div>
                  <p className="gsx-own-note" style={{ marginTop: "6px" }}>
                    Saves a calendar file (.ics) that works with Apple, Google
                    and Outlook calendars. Battery types and life are the
                    makers' published figures.
                  </p>
                </>
              ) : (
                <p className="gsx-d">
                  No battery-powered parts on this build. Add an optic or a
                  light and they show up here.
                </p>
              )}
            </div>
            <div className="gsx-card" style={{ padding: "10px 12px" }}>
              <p className="gsx-k">Maker safety notices</p>
              {recalls.length ? (
                recalls.map((n) => <NoticeCard key={n.id} n={n} fa={fa} />)
              ) : (
                <p className="gsx-d" style={{ marginTop: "4px" }}>
                  {rl
                    ? rl.t
                    : "This build has no firearm listing, so there is no model to check."}
                </p>
              )}
              <p className="gsx-own-note" style={{ marginTop: "6px" }}>
                Guns are outside the Consumer Product Safety Commission's reach,
                so there is no federal recall list for them: makers post their
                own notices.
              </p>
              <OwnerSources keys={["cpsa"]} />
            </div>
            {fa && page ? (
              <div className="gsx-card" style={{ padding: "10px 12px" }}>
                <p className="gsx-k">Manual, warranty and service</p>
                <p className="gsx-d" style={{ marginTop: "4px" }}>
                  {"The maker's page for this model: "}
                  <a
                    className="gsx-link"
                    href={page}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {`${fa.brand} ${fa.model}`}
                  </a>
                </p>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
