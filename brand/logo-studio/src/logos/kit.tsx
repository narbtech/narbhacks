import type { ReactNode } from "react";
import type { LogoRender } from "./types";

/**
 * Shared drawing helpers. Every concept may use these; none has to.
 *
 * Conventions: SVG user units, y down. A glyph is drawn with its outer
 * top-left corner at (0, 0). Cap height is whatever the concept chooses; the
 * `squircle` alphabet below uses 100 plus the stroke weight.
 */

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Map the 0..1 weight control onto a concept's own range; 0.5 gives `regular`. */
export function weightOf(
  weight: number,
  thin: number,
  regular: number,
  heavy: number
): number {
  const w = Math.min(1, Math.max(0, weight));
  return w <= 0.5
    ? lerp(thin, regular, w / 0.5)
    : lerp(regular, heavy, (w - 0.5) / 0.5);
}

/** Map the -1..1 spacing control onto a gap; 0 gives `regular`. */
export function gapOf(
  spacing: number,
  tight: number,
  regular: number,
  wide: number
): number {
  const s = Math.min(1, Math.max(-1, spacing));
  return s <= 0 ? lerp(regular, tight, -s) : lerp(regular, wide, s);
}

export interface Glyph {
  /** Width of the drawn shape, outer edge to outer edge. */
  w: number;
  /** Drawn with its outer top-left corner at (0, 0). */
  node: ReactNode;
}

export interface Block {
  node: ReactNode;
  width: number;
  height: number;
}

/** Set glyphs on one line with a fixed gap between their outer edges. */
export function setRow(glyphs: Glyph[], gap: number, height: number): Block {
  let x = 0;
  const parts: ReactNode[] = [];
  glyphs.forEach((g, i) => {
    parts.push(
      // biome-ignore lint/suspicious/noArrayIndexKey: glyph order is the identity
      <g key={i} transform={`translate(${round(x)} 0)`}>
        {g.node}
      </g>
    );
    x += g.w + gap;
  });
  return { node: <>{parts}</>, width: Math.max(0, x - gap), height };
}

/** Place blocks in a column (top to bottom) with a gap, aligned left or centred. */
export function column(
  blocks: Block[],
  gap: number,
  align: "left" | "center" = "left"
): Block {
  const width = Math.max(...blocks.map((b) => b.width));
  let y = 0;
  const parts = blocks.map((b, i) => {
    const x = align === "center" ? (width - b.width) / 2 : 0;
    const node = (
      // biome-ignore lint/suspicious/noArrayIndexKey: block order is the identity
      <g key={i} transform={`translate(${round(x)} ${round(y)})`}>
        {b.node}
      </g>
    );
    y += b.height + gap;
    return node;
  });
  return { node: <>{parts}</>, width, height: y - gap };
}

/** Place blocks in a row (left to right) with a gap, vertically centred. */
export function row(blocks: Block[], gap: number): Block {
  const height = Math.max(...blocks.map((b) => b.height));
  let x = 0;
  const parts = blocks.map((b, i) => {
    const node = (
      <g
        // biome-ignore lint/suspicious/noArrayIndexKey: block order is the identity
        key={i}
        transform={`translate(${round(x)} ${round((height - b.height) / 2)})`}
      >
        {b.node}
      </g>
    );
    x += b.width + gap;
    return node;
  });
  return { node: <>{parts}</>, width: x - gap, height };
}

/** Scale a block uniformly. */
export function scaled(b: Block, k: number): Block {
  return {
    node: <g transform={`scale(${round(k)})`}>{b.node}</g>,
    width: b.width * k,
    height: b.height * k,
  };
}

/** Turn a block into what a concept returns. */
export function render(b: Block): LogoRender {
  return { viewBox: [0, 0, round(b.width), round(b.height)], node: b.node };
}

/** Centre a block in a square, for `mark()`. `pad` is a fraction of the side. */
export function squareMark(b: Block, pad = 0): LogoRender {
  const side = Math.max(b.width, b.height) * (1 + pad * 2);
  return {
    viewBox: [0, 0, round(side), round(side)],
    node: (
      <g
        transform={`translate(${round((side - b.width) / 2)} ${round((side - b.height) / 2)})`}
      >
        {b.node}
      </g>
    ),
  };
}

export const round = (n: number) => Math.round(n * 100) / 100;

/* ------------------------------------------------------------------ */
/* A reference alphabet: rounded-square caps drawn as strokes          */
/* ------------------------------------------------------------------ */

export type Letter = "G" | "U" | "N" | "S" | "E" | "M" | "B" | "L";
export const WORD: Letter[] = ["G", "U", "N", "S", "E", "M", "B", "L", "E"];

/**
 * The lettering used by the reference concept: square-cornered terminals,
 * rounded bowls, flat-cut diagonals. `W` is the stroke weight (8 to 34 looks
 * right); every glyph is 100 + W tall.
 *
 * Other concepts should draw their own alphabets. This one is here as a
 * worked example of parametric weight, and as a fallback.
 */
export function squircle(W: number, ink: string): Record<Letter, Glyph> {
  const h = W / 2;
  const stroke = (d: string, w: number): Glyph => ({
    w: w + W,
    node: (
      <path
        d={d}
        transform={`translate(${h} ${h})`}
        fill="none"
        stroke={ink}
        strokeWidth={W}
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
    ),
  });
  const filled = (points: string, w: number): Glyph => ({
    w: w + W,
    node: (
      <polygon points={points} transform={`translate(${h} ${h})`} fill={ink} />
    ),
  });

  // G: the bar drops a little as the weight grows so the aperture stays open
  const bar = round(58 + (W - 20) * 0.3);
  // diagonals are cut flat at the cap and base lines, as type is
  const t = 1.3 * W;
  const nSlope = (100 + W) / (84 + W - t);
  const mSlope = 1.5;
  const mTop = round(-h + (50 - (-h + t)) * mSlope);
  const mMid = round(-h + (50 + h) * mSlope);
  const p = (pts: [number, number][]) =>
    pts.map(([x, y]) => `${round(x)},${round(y)}`).join(" ");

  return {
    G: stroke(
      `M84 18A18 18 0 0 0 66 0L24 0A24 24 0 0 0 0 24L0 76A24 24 0 0 0 24 100L60 100A24 24 0 0 0 84 76L84 ${bar}L48 ${bar}`,
      84
    ),
    U: stroke(
      "M0 0L0 76A24 24 0 0 0 24 100L60 100A24 24 0 0 0 84 76L84 0",
      84
    ),
    N: filled(
      p([
        [-h, 100 + h],
        [-h, -h],
        [-h + t, -h],
        [84 - h, -h + (84 - t) * nSlope],
        [84 - h, -h],
        [84 + h, -h],
        [84 + h, 100 + h],
        [84 + h - t, 100 + h],
        [h, -h + W * nSlope],
        [h, 100 + h],
      ]),
      84
    ),
    S: stroke(
      "M80 22A22 22 0 0 0 58 0L22 0A22 22 0 0 0 0 22L0 28A22 22 0 0 0 22 50L58 50A22 22 0 0 1 80 72L80 78A22 22 0 0 1 58 100L22 100A22 22 0 0 1 0 78",
      80
    ),
    E: stroke("M72 0L0 0L0 100L72 100M0 50L60 50", 72),
    M: filled(
      p([
        [-h, 100 + h],
        [-h, -h],
        [-h + t, -h],
        [50, mTop],
        [100 + h - t, -h],
        [100 + h, -h],
        [100 + h, 100 + h],
        [100 - h, 100 + h],
        [100 - h, -h + W * mSlope],
        [50, mMid],
        [h, -h + W * mSlope],
        [h, 100 + h],
      ]),
      100
    ),
    B: stroke(
      "M0 100L0 0L52 0A25 25 0 0 1 52 50L0 50M52 50L54 50A25 25 0 0 1 54 100L0 100",
      81
    ),
    L: stroke("M0 0L0 100L68 100", 68),
  };
}
