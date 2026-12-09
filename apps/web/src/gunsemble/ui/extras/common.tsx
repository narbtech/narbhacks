import { Fragment } from "react";
import type { LawSource } from "../../catalog/research/state-laws";

/* Shared pieces of the build-summary extras and their panels (styles/extras.css). */

/** Ounces as "1 lb 4.0 oz" or "12.5 oz". */
export function fmtOz(oz: number | null | undefined): string {
  if (oz == null || !Number.isFinite(oz)) return "—";
  const a = Math.abs(oz);
  if (a >= 16) {
    const lb = Math.floor(a / 16);
    const r = a - lb * 16;
    return `${oz < 0 ? "-" : ""}${lb} lb ${r.toFixed(1)} oz`;
  }
  return `${oz < 0 ? "-" : ""}${a.toFixed(a < 2 ? 2 : 1)} oz`;
}

export function fmtKg(oz: number | null | undefined): string {
  return oz == null ? "" : `${(oz * 0.0283495).toFixed(2)} kg`;
}

/** A weight change with its sign: "+2.0 oz", "−1.5 oz", "±0.02 oz". */
export function fmtSigned(oz: number | null | undefined): string {
  if (oz == null) return "";
  const s = oz > 0.05 ? "+" : oz < -0.05 ? "−" : "±";
  return s + fmtOz(Math.abs(oz));
}

export function fmtUsd(n: number | null | undefined): string {
  return n == null
    ? "Price not listed"
    : `$${(Math.round(n * 100) / 100).toFixed(n % 1 ? 2 : 0)}`;
}

export type IconKind =
  | "cw"
  | "xray"
  | "bad"
  | "warn"
  | "ok"
  | "x"
  | "min"
  | "info";

/** Small line icons drawn like the rest of the extras. */
export function ExtrasIcon({
  kind,
  size = 14,
}: {
  kind: IconKind;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{ flexShrink: 0 }}
    >
      {ICON_PATHS[kind]}
    </svg>
  );
}

const ICON_PATHS: Record<IconKind, React.ReactNode> = {
  cw: (
    <>
      <circle cx={12} cy={12} r={8} />
      <circle cx={12} cy={12} r={1.6} fill="currentColor" />
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
    </>
  ),
  xray: (
    <>
      <rect
        x={3}
        y={6.5}
        width={18}
        height={11}
        rx={2}
        strokeDasharray="3 2.4"
      />
      <path d="M7 12h10" />
      <circle cx={9.5} cy={12} r={1.4} fill="currentColor" />
    </>
  ),
  bad: (
    <>
      <circle cx={12} cy={12} r={9} />
      <path d="M15 9l-6 6M9 9l6 6" />
    </>
  ),
  warn: (
    <>
      <path d="M12 3l10 18H2z" />
      <path d="M12 10v4M12 17.5v.5" />
    </>
  ),
  ok: (
    <>
      <circle cx={12} cy={12} r={9} />
      <path d="M8 12.5l2.5 2.5L16 9.5" />
    </>
  ),
  x: <path d="M6 6l12 12M18 6L6 18" />,
  min: <path d="M5 19h14" />,
  info: (
    <>
      <circle cx={12} cy={12} r={9} />
      <path d="M12 11v5M12 8v.5" />
    </>
  ),
};

/** "Sources: a · b · c", each a link to the page the fact was read from. */
export function SourceList({
  map,
  keys,
}: {
  map: Record<string, LawSource>;
  keys: string[] | null | undefined;
}) {
  const list = (keys ?? []).filter((k, i, a) => map[k] && a.indexOf(k) === i);
  if (!list.length) return null;
  return (
    <p className="gsx-src">
      Sources:{" "}
      {list.map((k, i) => (
        <Fragment key={k}>
          {i ? " · " : ""}
          <a
            href={map[k].u}
            target="_blank"
            rel="noopener noreferrer"
            className="gsx-link"
          >
            {map[k].t}
          </a>
        </Fragment>
      ))}
    </p>
  );
}

/** A row that opens and closes a section below it. */
export function Disclosure({
  open,
  onToggle,
  children,
  className = "gsx-btn ghost",
  style,
}: {
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <button
      type="button"
      className={className}
      style={{ width: "100%", justifyContent: "space-between", ...style }}
      aria-expanded={open}
      onClick={onToggle}
    >
      <span>{children}</span>
      <span aria-hidden="true">{open ? "▴" : "▾"}</span>
    </button>
  );
}
