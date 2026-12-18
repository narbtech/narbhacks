import type { Units } from "./dimensionsFormat";

/** Gun space: x runs along the bore (muzzle at +x), y is up, z is across. Millimetres. */
export interface GunBox {
  min: readonly [number, number, number];
  max: readonly [number, number, number];
}

export interface Px {
  x: number;
  y: number;
}

export type Project = (p: readonly [number, number, number]) => Px | null;

export interface StatedFigures {
  lengthIn: number | null;
  lengthMaxIn: number | null;
  heightIn: number | null;
  widthIn: number | null;
}

export interface FitFlags {
  length: "overall" | "barrel" | null;
  height: boolean;
  width: boolean;
}

export interface Area {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export interface DimLine {
  kind: "length" | "height" | "width";
  a: Px;
  b: Px;
  /** Tick end points at a and at b (screen space). */
  ticks: [Px, Px, Px, Px];
  label: string;
  /** Label centre, before clamping. */
  mid: Px;
}

const MM_PER_IN = 25.4;
const trim = (n: number) =>
  Number(n.toFixed(2)).toLocaleString("en-US", { maximumFractionDigits: 2 });

/** "7.28 in · 185 mm", or the reverse when metric leads. */
export function figureLabel(inches: number, units: Units): string {
  const imp = `${trim(inches)} in`;
  const met = `${Math.round(inches * MM_PER_IN).toLocaleString("en-US")} mm`;
  return units === "metric" ? `${met} · ${imp}` : `${imp} · ${met}`;
}

/** Length label: the longest stated figure, flagged when the stock adjusts. */
export function lengthLabel(f: StatedFigures, units: Units): string | null {
  const longest = f.lengthMaxIn ?? f.lengthIn;
  if (longest === null) return null;
  const range =
    f.lengthIn !== null && f.lengthMaxIn !== null && f.lengthMaxIn > f.lengthIn;
  return range
    ? `${figureLabel(longest, units)} · stock extended`
    : figureLabel(longest, units);
}

/** Two tick end points either side of `p`, perpendicular to the line a to b. */
export function tickAt(p: Px, a: Px, b: Px, len = 9): [Px, Px] {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const d = Math.hypot(dx, dy) || 1;
  const nx = (-dy / d) * (len / 2);
  const ny = (dx / d) * (len / 2);
  return [
    { x: p.x - nx, y: p.y - ny },
    { x: p.x + nx, y: p.y + ny },
  ];
}

/** Keep a label of this size, centred on `mid`, inside the area. */
export function clampLabel(mid: Px, w: number, h: number, area: Area): Px {
  const x = Math.min(
    Math.max(mid.x, area.left + w / 2),
    Math.max(area.left + w / 2, area.right - w / 2)
  );
  const y = Math.min(
    Math.max(mid.y, area.top + h / 2),
    Math.max(area.top + h / 2, area.bottom - h / 2)
  );
  return { x, y };
}

const MIN_PX = 48;

function make(
  kind: DimLine["kind"],
  a: Px,
  b: Px,
  label: string
): DimLine | null {
  if (Math.hypot(b.x - a.x, b.y - a.y) < MIN_PX) return null;
  const [a1, a2] = tickAt(a, a, b);
  const [b1, b2] = tickAt(b, a, b);
  return {
    kind,
    a,
    b,
    ticks: [a1, a2, b1, b2],
    label,
    mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
  };
}

/**
 * The dimension lines to draw, in screen pixels. Lines sit outside the
 * measured box; a line that is edge-on or off screen is left out. Labels use
 * the stated figures, never numbers read from the model.
 */
export function buildDimLines(args: {
  box: GunBox;
  fit: FitFlags;
  stated: StatedFigures;
  units: Units;
  project: Project;
  /** Width is drawn only from above or from the muzzle. */
  showWidth: boolean;
}): DimLine[] {
  const { box, fit, stated, units, project } = args;
  const [x0, y0, z0] = box.min;
  const [x1, y1, z1] = box.max;
  const zc = (z0 + z1) / 2;
  const yc = (y0 + y1) / 2;
  const off = Math.max(10, (y1 - y0) * 0.14);
  const out: DimLine[] = [];
  if (fit.length === "overall") {
    const label = lengthLabel(stated, units);
    const a = project([x0, y0 - off, zc]);
    const b = project([x1, y0 - off, zc]);
    if (label && a && b) {
      const l = make("length", a, b, label);
      if (l) out.push(l);
    }
  }
  if (fit.height && stated.heightIn !== null) {
    const a = project([x1 + off, y0, zc]);
    const b = project([x1 + off, y1, zc]);
    if (a && b) {
      const l = make("height", a, b, figureLabel(stated.heightIn, units));
      if (l) out.push(l);
    }
  }
  if (args.showWidth && fit.width && stated.widthIn !== null) {
    const a = project([x1 + off, yc, z0]);
    const b = project([x1 + off, yc, z1]);
    if (a && b) {
      const l = make("width", a, b, figureLabel(stated.widthIn, units));
      if (l) out.push(l);
    }
  }
  return out;
}
