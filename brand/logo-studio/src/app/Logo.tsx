import type { CSSProperties } from "react";
import type { LogoConcept, LogoParams } from "../logos";
import { draw, type LogoKind } from "../logos/LogoSvg";

function box(vb: [number, number, number, number], pad: number) {
  const [x, y, w, h] = vb;
  const m = Math.max(w, h) * pad;
  return [x - m, y - m, w + m * 2, h + m * 2] as const;
}

interface FitProps {
  concept: LogoConcept;
  params: LogoParams;
  kind?: LogoKind;
  pad?: number;
  className?: string;
  style?: CSSProperties;
  label?: string;
  /** Hidden from assistive tech (when the surrounding control names it). */
  decorative?: boolean;
  align?: "xMidYMid" | "xMinYMid" | "xMaxYMid";
}

/** The artwork fitted inside its box (both width and height), centred. */
export function LogoFit({
  concept,
  params,
  kind = "full",
  pad = 0,
  className,
  style,
  label,
  decorative,
  align = "xMidYMid",
}: FitProps) {
  const r = draw(concept, params, kind);
  if (!r)
    return (
      <div className={`logo-missing ${className ?? ""}`}>
        Artwork unavailable
      </div>
    );
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={box(r.viewBox, pad).join(" ")}
      className={className}
      style={{ display: "block", width: "100%", height: "100%", ...style }}
      preserveAspectRatio={`${align} meet`}
      role={decorative ? undefined : "img"}
      aria-hidden={decorative ? true : undefined}
      aria-label={
        decorative ? undefined : (label ?? `Gunsemble logo, ${concept.name}`)
      }
    >
      {r.node}
    </svg>
  );
}

interface InProps {
  concept: LogoConcept;
  params: LogoParams;
  kind?: LogoKind;
  x: number;
  y: number;
  width: number;
  height: number;
  align?: "xMidYMid" | "xMinYMid" | "xMaxYMid";
  opacity?: number;
}

/** The artwork as a nested svg placed inside a larger SVG drawing (shirts, mugs, caps). */
export function LogoIn({
  concept,
  params,
  kind = "full",
  x,
  y,
  width,
  height,
  align = "xMidYMid",
  opacity,
}: InProps) {
  const r = draw(concept, params, kind);
  if (!r) return null;
  return (
    <svg
      aria-hidden="true"
      x={x}
      y={y}
      width={width}
      height={height}
      viewBox={r.viewBox.join(" ")}
      preserveAspectRatio={`${align} meet`}
      opacity={opacity}
      overflow="visible"
    >
      {r.node}
    </svg>
  );
}
