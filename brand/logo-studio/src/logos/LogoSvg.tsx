import type { CSSProperties } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { LogoConcept, LogoParams, LogoRender } from "./types";

export type LogoKind = "full" | "mark";

/** Draw a concept safely: a concept that throws shows nothing rather than breaking the page. */
export function draw(
  concept: LogoConcept,
  params: LogoParams,
  kind: LogoKind
): LogoRender | null {
  try {
    return kind === "mark" ? concept.mark(params) : concept.full(params);
  } catch {
    return null;
  }
}

interface Props {
  concept: LogoConcept;
  params: LogoParams;
  kind?: LogoKind;
  /** Space around the artwork, as a fraction of its larger side. */
  pad?: number;
  className?: string;
  style?: CSSProperties;
  /** Accessible name; defaults to the brand and the concept's name. */
  label?: string;
}

function padded(r: LogoRender, pad: number): [number, number, number, number] {
  const [x, y, w, h] = r.viewBox;
  const m = Math.max(w, h) * pad;
  return [x - m, y - m, w + m * 2, h + m * 2];
}

/** A concept as an inline <svg> that scales to its container's width. */
export function LogoSvg({
  concept,
  params,
  kind = "full",
  pad = 0,
  className,
  style,
  label,
}: Props) {
  const r = draw(concept, params, kind);
  if (!r) return null;
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={padded(r, pad).join(" ")}
      role="img"
      aria-label={label ?? `Gunsemble logo, ${concept.name}`}
      className={className}
      style={{ display: "block", width: "100%", height: "auto", ...style }}
    >
      {r.node}
    </svg>
  );
}

export interface ExportOptions {
  kind?: LogoKind;
  pad?: number;
  /** Paint this colour behind the artwork; leave out for a transparent file. */
  background?: string;
  /** Pixel width of the root element (the height follows the artwork). */
  width?: number;
}

/** A concept as a standalone SVG document: vector, self-contained, no fonts needed. */
export function logoSvgString(
  concept: LogoConcept,
  params: LogoParams,
  options: ExportOptions = {}
): { svg: string; width: number; height: number } | null {
  const r = draw(concept, params, options.kind ?? "full");
  if (!r) return null;
  const box = padded(r, options.pad ?? 0.08);
  const width = Math.round(options.width ?? 1600);
  const height = Math.max(1, Math.round((width * box[3]) / box[2]));
  const svg = renderToStaticMarkup(
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={box.join(" ")}
      width={width}
      height={height}
    >
      <title>{`Gunsemble logo, ${concept.name}`}</title>
      {options.background ? (
        <rect
          x={box[0]}
          y={box[1]}
          width={box[2]}
          height={box[3]}
          fill={options.background}
        />
      ) : null}
      {r.node}
    </svg>
  );
  return { svg: `<?xml version="1.0" encoding="UTF-8"?>\n${svg}`, width, height };
}
