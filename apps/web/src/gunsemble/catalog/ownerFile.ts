import type { Firearm, SavedBuild } from "../contracts";
import { factoryStock } from "../state/stock";
import { localStorageAdapter } from "../state/storage";
import type { Build, PlatformDef, Product } from "../types";
import { slotOption } from "./factory";
import { priceOf } from "./index";
import { localDate, type NoticeLine, niceDate, num0 } from "./owner";
import { type MakerNotice, OWNER_SOURCES } from "./research/owner-data";
import { topOpticFor } from "./topOptics";

/*
 * The owner file: the owner's own records for a gun (kept on this device
 * only), its parts and value, the batteries in it, and the makers' notices,
 * saved as a page to print or keep.
 */

/**
 * The owner's records, by build. Always this browser's own localStorage, never
 * the swappable profile storage: serial numbers stay on this device and are
 * never added to share links, saved-build codes or profile exports.
 */
export const OWNER_RECORDS_KEY = "gunsemble:owner-records";

export interface OwnerRecord {
  serial?: string;
  /** Bought on (yyyy-mm-dd). */
  date?: string;
  /** Bought from. */
  from?: string;
  /** Price paid, as typed. */
  paid?: string;
  notes?: string;
}

export function readOwnerRecords(): Record<string, OwnerRecord> {
  try {
    const t = localStorageAdapter.get(OWNER_RECORDS_KEY);
    const o = t ? JSON.parse(t) : {};
    return o && typeof o === "object" ? o : {};
  } catch {
    return {};
  }
}

/** False when this browser would not keep it. */
export function saveOwnerRecord(key: string, rec: OwnerRecord): boolean {
  try {
    const all = readOwnerRecords();
    all[key] = rec;
    return localStorageAdapter.set(OWNER_RECORDS_KEY, JSON.stringify(all));
  } catch {
    return false;
  }
}

/** Records follow a saved build when this is one, else the firearm (or platform). */
export function ownerRecordKey(
  def: PlatformDef,
  build: Build,
  code: string | null,
  saved: readonly SavedBuild[]
): string {
  const b = code ? saved.find((x) => x.code === code) : undefined;
  if (b) return `b:${b.id}`;
  return `f:${build.firearmId || def.id}`;
}

export interface OwnerPartRow {
  slot: string;
  name: string;
  price: number | null;
  kind: "msrp" | "sample" | null;
  /** As the maker ships it. */
  stock: boolean;
  /** A factory part shown by a similar part. */
  standIn: boolean;
  /** Counted in the value (changed or added parts). */
  counted: boolean;
}

export interface Battery {
  part: string;
  batt: string;
  life: string | null;
}

export interface OwnerParts {
  fa: Firearm | null;
  rows: OwnerPartRow[];
  value: number;
  /** Changed or added parts with no price. */
  missing: number;
  bats: Battery[];
  gunMsrp: number | null;
  /** Sample price of the base receiver or frame (no firearm listing). */
  base: number | null;
  /** Some prices are samples, not MSRP. */
  sampled: boolean;
  noGunPrice: boolean;
}

/** A part's price the way the app's totals price it: the maker's MSRP when on file, else the sample price. */
function partPrice(o: Product): { amount: number; kind: "msrp" | "sample" } {
  const d = priceOf(o);
  return { amount: d.amount, kind: d.kind };
}

/** Parts, value and batteries of a build. */
export function ownerParts(def: PlatformDef, build: Build): OwnerParts {
  const info = factoryStock(def, build);
  const fa = info.firearm;
  const rows: OwnerPartRow[] = [];
  const bats: Battery[] = [];
  let missing = 0;
  const gunMsrp = fa ? fa.msrpUsd || null : null;
  const base =
    !fa && def.base && def.base.price != null ? def.base.price : null;
  let value = (gunMsrp || 0) + (base || 0);
  let sampled = !fa && base != null;
  for (const s of def.slots) {
    const o = slotOption(def, build, s.id);
    if (!o) continue;
    const isStock =
      !!fa && (build.picks[s.id] || null) === (info.stock.picks[s.id] || null);
    const counted = !isStock;
    const pr = partPrice(o);
    if (counted) {
      if (pr.amount != null) {
        value += pr.amount;
        if (pr.kind !== "msrp") sampled = true;
      } else missing++;
    }
    const standIn = isStock && !!info.standIn[s.id];
    rows.push({
      slot: s.label || s.id,
      name:
        standIn && fa
          ? `${fa.brand} factory part`
          : (o.brand ? `${o.brand} ` : "") + o.name,
      price: pr.amount,
      kind: pr.kind,
      stock: isStock,
      standIn,
      counted,
    });
    const spec = (o.specs || []).find((x) => x && /battery/i.test(x[0] || ""));
    const bat = spec ? spec[1] : null;
    const od = s.id === "optic" || s.id === "magnifier" ? topOpticFor(o) : null;
    if (od?.batt)
      bats.push({
        part: `${od.b} ${od.n}`,
        batt: od.batt,
        life: od.life || null,
      });
    else if (bat) {
      const r = (o.specs || []).find(
        (x) => x && /run ?time|runtime/i.test(x[0] || "")
      );
      bats.push({
        part: (o.brand ? `${o.brand} ` : "") + o.name,
        batt: bat,
        life: r ? r[1] : null,
      });
    }
  }
  return {
    fa,
    rows,
    value,
    missing,
    bats,
    gunMsrp,
    base,
    sampled,
    noGunPrice: !!fa && !gunMsrp,
  };
}

export function priceText(r: OwnerPartRow): string {
  return !r.counted
    ? "with the gun"
    : r.price != null
      ? `$${num0(r.price)}${r.kind === "msrp" ? " MSRP" : " sample"}`
      : "not listed";
}

export function valueNote(p: OwnerParts): string {
  return (
    (p.gunMsrp
      ? "The gun's MSRP plus prices of the parts you changed or added. "
      : p.noGunPrice
        ? "The gun's price is not on file, so this counts only the parts you changed or added. "
        : "No firearm listing, so this adds a sample price for the base receiver or frame and every part. ") +
    (p.sampled ? "Some prices are samples, not the maker's MSRP. " : "") +
    (p.missing
      ? `${p.missing} part price${p.missing > 1 ? "s are" : " is"} not listed. `
      : "") +
    "Check your home or renter's insurance for a limit on firearm theft and compare it with this total."
  );
}

/** A calendar file (.ics) with a repeating battery check for each battery. */
export function batteryCalendar(
  bats: Battery[],
  months: number,
  title: string
): string {
  const esc = (t: string) =>
    String(t)
      .replace(/\\/g, "\\\\")
      .replace(/;/g, "\\;")
      .replace(/,/g, "\\,")
      .replace(/\n/g, "\\n");
  // Start on day 28 or earlier: a monthly repeat that starts on the 29th to
  // 31st skips the months without that day (RFC 5545 drops repeats that land
  // on dates such as 30 February).
  const d = new Date();
  d.setDate(Math.min(d.getDate(), 28));
  d.setMonth(d.getMonth() + months);
  const ymd = (x: Date) =>
    x.getFullYear() +
    String(x.getMonth() + 1).padStart(2, "0") +
    String(x.getDate()).padStart(2, "0");
  const stamp = new Date()
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d+Z$/, "Z");
  const L = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Gunsemble//Owner file//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
  ];
  bats.forEach((b, i) => {
    L.push(
      "BEGIN:VEVENT",
      `UID:gsx-${Date.now().toString(36)}-${i}@gunsemble`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${ymd(d)}`,
      `RRULE:FREQ=MONTHLY;INTERVAL=${months}`,
      `SUMMARY:${esc(`Battery check: ${b.part} (${b.batt})`)}`,
      `DESCRIPTION:${esc(
        `${title ? `${title}: ` : ""}check or replace the ${b.batt} in the ${b.part}${
          b.life ? `. Maker's battery life: ${b.life}` : ""
        }. Reminder made with Gunsemble.`
      )}`,
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      `DESCRIPTION:${esc(`Battery check: ${b.part}`)}`,
      "TRIGGER:-PT9H",
      "END:VALARM",
      "END:VEVENT"
    );
  });
  L.push("END:VCALENDAR");
  return `${L.join("\r\n")}\r\n`;
}

export interface OwnerFileInput {
  title: string;
  sub: string;
  rec: OwnerRecord;
  withSerial: boolean;
  parts: OwnerParts;
  recalls: MakerNotice[];
  recallLine: NoticeLine | null;
  code: string;
  makerUrl?: string | null;
}

/** The owner file as a page to open on any device, print or save as a PDF. */
export function ownerFileHtml(o: OwnerFileInput): string {
  const e = (t: unknown) =>
    String(t == null ? "" : t)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  const rec = o.rec || {};
  const p = o.parts;
  const rows = p.rows
    .map(
      (r) =>
        `<tr><td>${e(r.slot)}</td><td>${e(r.name)}</td><td>${
          r.stock ? "Factory" : p.fa ? "Aftermarket" : "Part"
        }</td><td class=n>${e(priceText(r))}</td></tr>`
    )
    .join("");
  const bats = p.bats.length
    ? p.bats
        .map(
          (b) =>
            `<li>${e(b.part)}: ${e(b.batt)}${b.life ? ` (${e(b.life)})` : ""}</li>`
        )
        .join("")
    : "<li>No battery-powered parts on this build.</li>";
  const recs = o.recalls.length
    ? o.recalls
        .map(
          (n) =>
            `<li><b>${e(n.t)}</b> (${e(n.mk)}${n.d ? `, ${e(niceDate(n.d))}` : ""}). ${e(n.p)} ${e(n.a)}${
              n.r ? ` Covers: ${e(n.r)}.` : ""
            } <a href="${e(n.u)}">${e(n.u)}</a></li>`
        )
        .join("")
    : `<li>${e(o.recallLine ? o.recallLine.t : "No firearm listing on this build.")}</li>`;
  const recRows = (
    [
      [
        "Serial number",
        o.withSerial ? rec.serial : rec.serial ? "(left out of this copy)" : "",
      ],
      ["Bought on", rec.date],
      ["Bought from", rec.from],
      ["Price paid", rec.paid],
      ["Notes", rec.notes],
    ] as [string, string | undefined][]
  )
    .map((x) => `<tr><th>${e(x[0])}</th><td>${e(x[1] || "\u00a0")}</td></tr>`)
    .join("");
  return (
    `<!DOCTYPE html><html lang=en><head><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Owner file: ${e(o.title)}</title><style>` +
    "body{font:15px/1.5 -apple-system,Segoe UI,Roboto,sans-serif;color:#111;max-width:820px;margin:24px auto;padding:0 18px}h1{font-size:24px;margin:0}h2{font-size:15px;text-transform:uppercase;letter-spacing:.06em;border-bottom:2px solid #111;padding-bottom:4px;margin-top:26px}" +
    "table{width:100%;border-collapse:collapse}td,th{border-bottom:1px solid #ccc;padding:6px 8px;text-align:left;vertical-align:top}th{width:28%;font-weight:600}.n{text-align:right;white-space:nowrap}.m{color:#555;font-size:13px}.tot td{font-weight:700;border-top:2px solid #111}" +
    "@media print{body{margin:0}a{color:#111}}</style></head><body>" +
    `<h1>${e(o.title)}</h1><p class=m>${e(o.sub)}<br>Owner file made with Gunsemble on ${e(localDate())}. Build code: ${e(o.code || "")}</p>` +
    `<h2>My records</h2><table>${recRows}</table><p class=m>Keep this file somewhere safe. ATF publishes a personal firearms record form for the same purpose: <a href="${OWNER_SOURCES.atfRecord.u}">ATF P 3312.8</a>.</p>` +
    `<h2>Parts and value</h2><table><tr><th>Part</th><th>Item</th><th>Type</th><th class=n>Price</th></tr>${
      p.fa
        ? `<tr><td>Firearm</td><td>${e(o.title)}</td><td>As shipped</td><td class=n>${
            p.gunMsrp ? `$${num0(p.gunMsrp)} MSRP` : "not on file"
          }</td></tr>`
        : p.base != null
          ? `<tr><td>Base</td><td>Receiver or frame and small parts</td><td></td><td class=n>$${num0(p.base)} sample</td></tr>`
          : ""
    }${rows}` +
    `<tr class=tot><td colspan=3>${
      p.noGunPrice
        ? "Added parts (the gun's price is not on file)"
        : "Estimated value"
    }</td><td class=n>$${num0(p.value)}</td></tr></table>` +
    `<p class=m>${e(valueNote(p))} Prices are what makers and sellers listed when Gunsemble last checked.</p>` +
    `<h2>Batteries</h2><ul>${bats}</ul>` +
    `<h2>Maker safety notices</h2><ul>${recs}</ul>` +
    (o.makerUrl
      ? `<h2>Maker's page</h2><p><a href="${e(o.makerUrl)}">${e(o.makerUrl)}</a> (owner's manual, warranty and service)</p>`
      : "") +
    "<p class=m>Gunsemble is a planning tool. Prices, notices and specifications come from the sources it cites and can change. Your dealer and the maker have the final word.</p></body></html>"
  );
}

/** A file name from a title: "Owner file: Glock 19" -> "glock-19". */
export const fileSlug = (title: string) =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
