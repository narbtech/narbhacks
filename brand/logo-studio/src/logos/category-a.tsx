import {
  type Block,
  column,
  gapOf,
  type Glyph,
  type Letter,
  render,
  round,
  setRow,
  squareMark,
  squircle,
  weightOf,
} from "./kit";
import type { LogoConcept, LogoParams } from "./types";

/* ------------------------------------------------------------------ */
/* A1  Red Dot (reference implementation of the contract)              */
/* ------------------------------------------------------------------ */

/** The G as a reflex-sight reticle: an open ring, three hash marks, the dot. */
function reticleG(W: number, p: LogoParams, detail: boolean): Glyph {
  const h = W / 2;
  // open the ring at the upper right, like the aperture of a G
  const a = (-40 * Math.PI) / 180;
  const sx = round(50 + 50 * Math.cos(a));
  const sy = round(50 + 50 * Math.sin(a));
  const tick = Math.max(3, W * 0.3);
  const inner = 50 - h; // inside edge of the ring
  return {
    w: 100 + W,
    node: (
      <g transform={`translate(${h} ${h})`}>
        <path
          d={`M${sx} ${sy}A50 50 0 1 0 100 50L${round(50 + inner * 0.45)} 50`}
          fill="none"
          stroke={p.primary}
          strokeWidth={W}
          strokeLinejoin="miter"
        />
        {detail ? (
          <>
            <path
              d={`M50 ${round(50 - inner + 5)}L50 ${round(50 - inner * 0.5)}M${round(50 - inner + 5)} 50L${round(50 - inner * 0.5)} 50M50 ${round(50 + inner * 0.5)}L50 ${round(50 + inner - 5)}`}
              fill="none"
              stroke={p.primary}
              strokeWidth={tick}
            />
            <circle cx={50} cy={50} r={round(Math.max(5, W * 0.45))} fill={p.secondary} />
          </>
        ) : null}
      </g>
    ),
  };
}

function redDotWord(p: LogoParams): Block {
  const W = weightOf(p.weight, 10, 20, 30);
  const gap = gapOf(p.spacing, 6, 14, 36);
  const H = 100 + W;
  const g = squircle(W, p.primary);
  const G = reticleG(W, p, p.showIcon);
  const line = (letters: Letter[], first?: Glyph) =>
    setRow([...(first ? [first] : []), ...letters.map((l) => g[l])], gap, H);
  if (p.layout === "stacked")
    return column(
      [line(["U", "N"], G), line(["S", "E", "M", "B", "L", "E"])],
      W * 0.9,
      "left"
    );
  return line(["U", "N", "S", "E", "M", "B", "L", "E"], G);
}

const RED_DOT: LogoConcept = {
  id: "A1",
  number: 1,
  category: "A",
  name: "Red Dot",
  philosophy:
    "The G is a reflex sight: ring, hash marks and the dot. One idea a shooter reads at once, and the dot carries the brand down to a 16-pixel favicon.",
  hasIcon: true,
  scores: {
    recognition: 9,
    originality: 7,
    legibility: 8,
    scalability: 9,
    premium: 8,
    relevance: 7,
  },
  full: (p) => render(redDotWord(p)),
  mark: (p) => {
    const W = weightOf(p.weight, 12, 20, 28);
    const G = reticleG(W, p, true);
    return squareMark({ node: G.node, width: G.w, height: 100 + W }, 0.08);
  },
};

/** Category A, illustrative typography. A1 is the reference; A2 to A5 are added by the category's designer. */
export const CATEGORY_A: LogoConcept[] = [RED_DOT];
