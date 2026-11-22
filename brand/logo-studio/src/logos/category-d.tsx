import type { ReactNode } from "react";
import {
  type Block,
  column,
  type Glyph,
  gapOf,
  type Letter,
  render,
  round,
  row,
  scaled,
  setRow,
  squareMark,
  WORD,
  weightOf,
} from "./kit";
import type { LogoConcept, LogoParams } from "./types";

/* ------------------------------------------------------------------ */
/* Shared geometry                                                     */
/* ------------------------------------------------------------------ */

type Pt = [number, number];

const num = (n: number) => String(round(n));
const pointList = (pts: Pt[]) =>
  pts.map(([x, y]) => `${num(x)},${num(y)}`).join(" ");
/** Closed contours as one path string (combine with evenodd for holes). */
const contourPath = (contours: Pt[][]) =>
  contours
    .map((c) => `M${c.map(([x, y]) => `${num(x)} ${num(y)}`).join("L")}Z`)
    .join("");
const signedArea = (c: Pt[]) => {
  let a = 0;
  for (let i = 0; i < c.length; i++) {
    const [x0, y0] = c[i];
    const [x1, y1] = c[(i + 1) % c.length];
    a += x0 * y1 - x1 * y0;
  }
  return a / 2;
};
/** Return the contour wound positively (or negatively when `positive` is false). */
const wound = (c: Pt[], positive = true) =>
  signedArea(c) > 0 === positive ? c : [...c].reverse();

const GUN: Letter[] = ["G", "U", "N"];
const SEMBLE: Letter[] = ["S", "E", "M", "B", "L", "E"];

/** Horizontal thickness of a slanted band whose perpendicular thickness is W. */
function slantWidth(W: number, run: (a: number) => number, rise = 100) {
  let a = W;
  for (let i = 0; i < 6; i++) {
    const dx = run(a);
    a = W * Math.sqrt(1 + (dx / rise) ** 2);
  }
  return a;
}

/* ------------------------------------------------------------------ */
/* D1  Exploded View                                                   */
/* ------------------------------------------------------------------ */

/**
 * A letter is a fixed core plus parts that slide off it along one axis,
 * perpendicular to the face they were joined on. Each guide is a point on
 * that face (assembled position); the dashed assembly line runs from it to
 * where the part now sits.
 */
interface Piece {
  shape: Pt[];
  dir: Pt;
  guides: Pt[];
}

const rectPts = (x: number, y: number, w: number, h: number): Pt[] => [
  [x, y],
  [x + w, y],
  [x + w, y + h],
  [x, y + h],
];

/** A rectangle with 45-degree cuts of size k on the named corners. */
function chamfered(
  x: number,
  y: number,
  w: number,
  h: number,
  k: number,
  corners: string
): Pt[] {
  const has = (c: string) => corners.split(" ").includes(c);
  return [
    ...(has("tl")
      ? ([
          [x, y + k],
          [x + k, y],
        ] as Pt[])
      : ([[x, y]] as Pt[])),
    ...(has("tr")
      ? ([
          [x + w - k, y],
          [x + w, y + k],
        ] as Pt[])
      : ([[x + w, y]] as Pt[])),
    ...(has("br")
      ? ([
          [x + w, y + h - k],
          [x + w - k, y + h],
        ] as Pt[])
      : ([[x + w, y + h]] as Pt[])),
    ...(has("bl")
      ? ([
          [x + k, y + h],
          [x, y + h - k],
        ] as Pt[])
      : ([[x, y + h]] as Pt[])),
  ];
}

const fixed = (shape: Pt[]): Piece => ({ shape, dir: [0, 0], guides: [] });
const sliding = (shape: Pt[], dir: Pt, guides: Pt[]): Piece => ({
  shape,
  dir,
  guides,
});

/** The parts of each letter at stroke W (cap height 100). */
function partsOf(W: number): Record<Letter, Piece[]> {
  const k = W * 0.7; // every outer corner is cut at 45 degrees by this much
  const h = W / 2;
  const up: Pt = [0, -1];
  const down: Pt = [0, 1];
  const right: Pt = [1, 0];

  // G: the top arm lifts, the hook (bottom bar, right stem, spur) drops
  const gw = 84;
  const bt = 40 + W * 0.1; // top of the spur
  const bh = W * 0.8; // spur thickness
  const G = [
    fixed(rectPts(0, W, W, 100 - 2 * W)),
    sliding(chamfered(0, 0, gw, W, k, "tl"), up, [[h, W]]),
    sliding(
      [
        [0, 100 - W],
        [gw - W, 100 - W],
        [gw - W, bt + bh],
        [44, bt + bh],
        [44, bt],
        [gw, bt],
        [gw, 100 - k],
        [gw - k, 100],
        [k, 100],
        [0, 100 - k],
      ],
      down,
      [[h, 100 - W]]
    ),
  ];

  // U: the stems lift off the base
  const uw = 84;
  const U = [
    fixed(chamfered(0, 100 - W, uw, W, k, "bl br")),
    sliding(rectPts(0, 0, W, 100 - W), up, [[h, 100 - W]]),
    sliding(rectPts(uw - W, 0, W, 100 - W), up, [[uw - h, 100 - W]]),
  ];

  // N: the diagonal and its two shoulders are the core; the left stem
  // drops out of the top shoulder, the right one rises out of the foot
  const nw = 78 + W * 0.3;
  const na = slantWidth(W, (a) => nw - 2 * W - a);
  const N = [
    fixed([
      [W, 0],
      [W + na, 0],
      [nw - W, 100],
      [nw - W - na, 100],
    ]),
    fixed(rectPts(0, 0, W, W)),
    fixed(rectPts(nw - W, 100 - W, W, W)),
    sliding(rectPts(0, W, W, 100 - W), down, [[h, W]]),
    sliding(rectPts(nw - W, 0, W, 100 - W), up, [[nw - h, 100 - W]]),
  ];

  // M: the V and its shoulders are the core; both stems drop out of it
  const mw = 96 + W * 0.5;
  const ma = slantWidth(W, (a) => mw / 2 - a / 2 - W);
  const M = [
    fixed([
      [W, 0],
      [W + ma, 0],
      [mw / 2 + ma / 2, 100],
      [mw / 2 - ma / 2, 100],
    ]),
    fixed([
      [mw - W - ma, 0],
      [mw - W, 0],
      [mw / 2 + ma / 2, 100],
      [mw / 2 - ma / 2, 100],
    ]),
    fixed(rectPts(0, 0, W, W)),
    fixed(rectPts(mw - W, 0, W, W)),
    sliding(rectPts(0, W, W, 100 - W), down, [[h, W]]),
    sliding(rectPts(mw - W, W, W, 100 - W), down, [[mw - h, W]]),
  ];

  // S: the upper hook lifts and the lower hook drops off the spine
  const sw = 80;
  const S = [
    fixed(chamfered(0, 50 - h, sw, W, k, "tr bl")),
    sliding(
      [
        [k, 0],
        [sw, 0],
        [sw, W],
        [W, W],
        [W, 50 - h],
        [0, 50 - h],
        [0, k],
      ],
      up,
      [[h, 50 - h]]
    ),
    sliding(
      [
        [sw - W, 50 + h],
        [sw, 50 + h],
        [sw, 100 - k],
        [sw - k, 100],
        [0, 100],
        [0, 100 - W],
        [sw - W, 100 - W],
      ],
      down,
      [[sw - h, 50 + h]]
    ),
  ];

  // E and L: the arms slide off the stem
  const ew = 66;
  const E = [
    fixed(rectPts(0, 0, W, 100)),
    sliding(rectPts(W, 0, ew - W, W), right, [[W, h]]),
    sliding(rectPts(W, 50 - h, ew - 8 - W, W), right, [[W, 50]]),
    sliding(rectPts(W, 100 - W, ew - W, W), right, [[W, 100 - h]]),
  ];
  const L = [
    fixed(rectPts(0, 0, W, 100)),
    sliding(rectPts(W, 100 - W, 62 - W, W), right, [[W, 100 - h]]),
  ];

  // B: both bowls come away from the stem as one part
  const bu = 72; // upper bowl width
  const bl = 78; // lower bowl width
  const apex = bu - W * 0.35; // the waist notch
  const B = [
    fixed(rectPts(0, 0, W, 100)),
    sliding(
      [
        [W, 0],
        [bu - k, 0],
        [bu, k],
        [bu, 50 - h],
        [apex, 50],
        [bl, 50 + h],
        [bl, 100 - k],
        [bl - k, 100],
        [W, 100],
        [W, 100 - W],
        [bl - W, 100 - W],
        [bl - W, 50 + h],
        [W, 50 + h],
        [W, 50 - h],
        [bu - W, 50 - h],
        [bu - W, W],
        [W, W],
      ],
      right,
      [
        [W, h],
        [W, 50],
        [W, 100 - h],
      ]
    ),
  ];

  return { G, U, N, S, E, M, B, L };
}

/** Draw a letter's parts pulled apart by `gap` (0 = assembled), with assembly lines. */
function explodedGlyph(
  pieces: Piece[],
  gap: number,
  p: LogoParams,
  lineW: number
): Glyph {
  const moved = pieces.map((pc) =>
    pc.shape.map(([x, y]): Pt => [x + pc.dir[0] * gap, y + pc.dir[1] * gap])
  );
  const xs = moved.flat().map(([x]) => x);
  const minX = Math.min(...xs);
  const lines: ReactNode[] = [];
  if (gap > 0)
    pieces.forEach((pc, i) => {
      pc.guides.forEach((face, j) => {
        const seat = face;
        const end: Pt = [face[0] + pc.dir[0] * gap, face[1] + pc.dir[1] * gap];
        lines.push(
          <line
            // biome-ignore lint/suspicious/noArrayIndexKey: part order is the identity
            key={`${i}-${j}`}
            x1={num(seat[0])}
            y1={num(seat[1])}
            x2={num(end[0])}
            y2={num(end[1])}
            stroke={p.secondary}
            strokeWidth={num(lineW)}
            strokeDasharray={`${num(lineW * 1.9)} ${num(lineW * 1.3)}`}
          />
        );
      });
    });
  return {
    w: Math.max(...xs) - minX,
    node: (
      <g transform={`translate(${num(-minX)} 0)`}>
        {moved.map((s, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: part order is the identity
          <polygon key={i} points={pointList(s)} fill={p.primary} />
        ))}
        {lines}
      </g>
    ),
  };
}

function explodedLine(
  letters: Letter[],
  p: LogoParams,
  W: number,
  gap: number,
  apart: number
): Block {
  const parts = partsOf(W);
  const lineW = 1.4 + W * 0.05;
  const r = setRow(
    letters.map((l) => explodedGlyph(parts[l], apart, p, lineW)),
    gap,
    100
  );
  return {
    node: <g transform={`translate(0 ${num(apart)})`}>{r.node}</g>,
    width: r.width,
    height: 100 + 2 * apart,
  };
}

function explodedWord(p: LogoParams): Block {
  const W = weightOf(p.weight, 10, 17, 25);
  const apart = p.showIcon ? 12 + W * 0.15 : 0;
  const gap = gapOf(p.spacing, 6, 15, 36) + (p.showIcon ? 4 : 0);
  if (p.layout === "stacked")
    return column(
      [
        explodedLine(GUN, p, W, gap, apart),
        explodedLine(SEMBLE, p, W, gap, apart),
      ],
      14,
      "left"
    );
  return explodedLine(WORD, p, W, gap, apart);
}

const EXPLODED: LogoConcept = {
  id: "D1",
  number: 16,
  category: "D",
  name: "Exploded View",
  philosophy:
    "Each letter is shown as a parts diagram, its strokes eased off a fixed core along dashed assembly lines. The word itself is being assembled, which is what Gunsemble lets customers do.",
  hasIcon: true,
  scores: {
    recognition: 7,
    originality: 9,
    legibility: 6,
    scalability: 5,
    premium: 7,
    relevance: 9,
  },
  full: (p) => render(explodedWord(p)),
  mark: (p) => {
    const W = weightOf(p.weight, 16, 22, 28);
    const apart = 14;
    const g = explodedGlyph(partsOf(W).G, apart, p, 3.2);
    return squareMark(
      {
        node: <g transform={`translate(0 ${apart})`}>{g.node}</g>,
        width: g.w,
        height: 100 + 2 * apart,
      },
      0.04
    );
  },
};

/* ------------------------------------------------------------------ */
/* D2  Blueprint                                                       */
/* ------------------------------------------------------------------ */

/**
 * Geometric letters drawn as centre-line skeletons. The outline is cut
 * from them with a mask: the skeleton at full body width is painted
 * white, the same skeleton at body width minus two outline widths black.
 * What remains is the exact outline of the union of the strokes, with
 * true holes. Strokes overshoot the cap and base lines and are clipped
 * flat there (the black layer is clipped one outline width inside).
 */
function blueprintSkeletons(
  W: number
): Record<Letter, { d: string; w: number }> {
  const h = W / 2;
  const o = W * 1.2; // overshoot past cap and base, clipped away
  const f = (n: number) => num(n);
  const seg = (a: Pt, b: Pt, ext: number) => {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const ux = (b[0] - a[0]) / len;
    const uy = (b[1] - a[1]) / len;
    return `M${f(a[0] - ux * ext)} ${f(a[1] - uy * ext)}L${f(b[0] + ux * ext)} ${f(b[1] + uy * ext)}`;
  };
  const stem = (x: number) => `M${f(x)} ${f(-o)}L${f(x)} ${f(100 + o)}`;

  // G: a circle open at the upper right, the bar into the centre
  const R = 50 - h;
  const ga = (-42 * Math.PI) / 180;
  const G = `M${f(50 + R * Math.cos(ga))} ${f(50 + R * Math.sin(ga))}A${f(R)} ${f(R)} 0 1 0 ${f(50 + R)} 50L${f(54)} 50`;

  const uw = 80 + W * 0.3;
  const ur = (uw - W) / 2;
  const U = `M${f(h)} ${f(-o)}L${f(h)} ${f(100 - h - ur)}A${f(ur)} ${f(ur)} 0 0 0 ${f(uw - h)} ${f(100 - h - ur)}L${f(uw - h)} ${f(-o)}`;

  // N and M: diagonals start at the outer top corner, cut flat by the clip
  const nw = 76 + W * 0.5;
  const na = slantWidth(W, (a) => nw - a);
  const N = `${stem(h)}${stem(nw - h)}${seg([na / 2, 0], [nw - na / 2, 100], o)}`;

  const mw = 96 + W * 0.6;
  const ma = slantWidth(W, (a) => mw / 2 - a / 2);
  const M = `${stem(h)}${stem(mw - h)}${seg([ma / 2, 0], [mw / 2, 100], o)}${seg([mw - ma / 2, 0], [mw / 2, 100], o)}`;

  // S: two elliptical bowls meeting on a flat spine, the upper one smaller
  const sw = 66 + W * 0.4;
  const rx = (sw - W) / 2;
  const ry1 = (100 - W) * 0.235;
  const ry2 = (100 - W) * 0.265;
  const rx1 = rx * 0.94;
  const cx = sw / 2;
  const a1 = (-28 * Math.PI) / 180;
  const a2 = (152 * Math.PI) / 180;
  const c2 = h + 2 * ry1 + ry2;
  const S = `M${f(cx + rx1 * Math.cos(a1))} ${f(h + ry1 + ry1 * Math.sin(a1))}A${f(rx1)} ${f(ry1)} 0 1 0 ${f(cx)} ${f(h + 2 * ry1)}A${f(rx)} ${f(ry2)} 0 1 1 ${f(cx + rx * Math.cos(a2))} ${f(c2 + ry2 * Math.sin(a2))}`;

  const ew = 58 + W * 0.3;
  const E = `${stem(h)}M${f(h)} ${f(h)}L${f(ew - h)} ${f(h)}M${f(h)} 50L${f(ew - 8 - h)} 50M${f(h)} ${f(100 - h)}L${f(ew - h)} ${f(100 - h)}`;

  // B: two round bowls, the lower one wider and taller
  const bw = 64 + W * 0.4;
  const ym = 47;
  const ru = (ym - h) / 2;
  const rl = (100 - h - ym) / 2;
  const xu = bw - 6 - h; // upper bowl's outer skeleton x
  const xl = bw - h;
  const B = `${stem(h)}M${f(h)} ${f(h)}L${f(xu - ru)} ${f(h)}A${f(ru)} ${f(ru)} 0 0 1 ${f(xu - ru)} ${f(ym)}L${f(h)} ${f(ym)}M${f(h)} ${f(ym)}L${f(xl - rl)} ${f(ym)}A${f(rl)} ${f(rl)} 0 0 1 ${f(xl - rl)} ${f(100 - h)}L${f(h)} ${f(100 - h)}`;

  const lw = 54 + W * 0.3;
  const L = `${stem(h)}M${f(h)} ${f(100 - h)}L${f(lw - h)} ${f(100 - h)}`;

  return {
    G: { d: G, w: 100 },
    U: { d: U, w: uw },
    N: { d: N, w: nw },
    S: { d: S, w: sw },
    E: { d: E, w: ew },
    M: { d: M, w: mw },
    B: { d: B, w: bw },
    L: { d: L, w: lw },
  };
}

/** Outline lettering for a run of letters, as a block 100 tall. */
function outlineRun(
  letters: Letter[],
  p: LogoParams,
  W: number,
  t: number,
  gap: number,
  id: string
): Block & { edges: number[] } {
  const sk = blueprintSkeletons(W);
  const layer = (width: number, colour: string): Glyph[] =>
    letters.map((l) => ({
      w: sk[l].w,
      node: (
        <path
          d={sk[l].d}
          fill="none"
          stroke={colour}
          strokeWidth={num(width)}
          strokeLinecap="square"
          strokeLinejoin="miter"
          strokeMiterlimit={10}
        />
      ),
    }));
  const outer = setRow(layer(W, "#fff"), gap, 100);
  const inner = setRow(layer(W - 2 * t, "#000"), gap, 100);
  const width = outer.width;
  const edges: number[] = [];
  let x = 0;
  for (const l of letters) {
    edges.push(x, x + sk[l].w);
    x += sk[l].w + gap;
  }
  const m = `${id}-m`;
  const cw = `${id}-cw`;
  const cb = `${id}-cb`;
  return {
    width,
    height: 100,
    edges,
    node: (
      <>
        <defs>
          <clipPath id={cw}>
            <rect x={-10} y={0} width={num(width + 20)} height={100} />
          </clipPath>
          <clipPath id={cb}>
            <rect
              x={-10}
              y={num(t)}
              width={num(width + 20)}
              height={num(100 - 2 * t)}
            />
          </clipPath>
          <mask
            id={m}
            maskUnits="userSpaceOnUse"
            x={-10}
            y={-10}
            width={num(width + 20)}
            height={120}
          >
            <g clipPath={`url(#${cw})`}>{outer.node}</g>
            <g clipPath={`url(#${cb})`}>{inner.node}</g>
          </mask>
        </defs>
        <rect
          x={0}
          y={0}
          width={num(width)}
          height={100}
          fill={p.primary}
          mask={`url(#${m})`}
        />
      </>
    ),
  };
}

/** Cap and base construction lines, a width dimension above and a height dimension at the left. */
function draftingMarks(
  width: number,
  edges: number[],
  p: LogoParams
): ReactNode {
  const s = p.secondary;
  const lw = 1.6;
  const ov = 26; // overhang of the construction lines
  const dy = -24; // the width dimension line
  const dx = -16; // the height dimension line
  const slash = (x: number, y: number) =>
    `M${num(x - 4)} ${num(y + 4)}L${num(x + 4)} ${num(y - 4)}`;
  const ticks = edges
    .slice(1, -1)
    .map((e) => `M${num(e)} ${dy - 3}L${num(e)} ${dy + 3}`)
    .join("");
  return (
    <g fill="none" stroke={s} strokeWidth={lw}>
      <path
        d={`M${-ov} 0L${num(width + ov)} 0M${-ov} 100L${num(width + ov)} 100`}
        strokeOpacity={0.7}
      />
      <path
        d={`M0 ${dy}L${num(width)} ${dy}M0 ${dy - 8}L0 -6M${num(width)} ${dy - 8}L${num(width)} -6M${dx} 0L${dx} 100`}
      />
      <path d={ticks} strokeOpacity={0.8} />
      <path
        d={`${slash(0, dy)}${slash(width, dy)}${slash(dx, 0)}${slash(dx, 100)}`}
        strokeWidth={lw * 1.6}
      />
    </g>
  );
}

function blueprintLine(
  letters: Letter[],
  p: LogoParams,
  W: number,
  t: number,
  gap: number,
  id: string
): Block {
  const run = outlineRun(letters, p, W, t, gap, id);
  if (!p.showIcon) return run;
  // margins hold the drafting marks: 26 left (overhang), 32 above, 26 right, 1 below
  return {
    width: run.width + 52,
    height: 133,
    node: (
      <g transform="translate(26 32)">
        {draftingMarks(run.width, run.edges, p)}
        {run.node}
      </g>
    ),
  };
}

function blueprintWord(p: LogoParams): Block {
  const W = weightOf(p.weight, 14, 22, 28);
  const t = weightOf(p.weight, 3, 4.5, 6);
  const gap = gapOf(p.spacing, 6, 18, 44);
  const id = `${p.uid}-d2`;
  if (p.layout === "stacked")
    return column(
      [
        blueprintLine(GUN, p, W, t, gap, `${id}a`),
        blueprintLine(SEMBLE, p, W, t, gap, `${id}b`),
      ],
      p.showIcon ? 4 : 22,
      "left"
    );
  return blueprintLine(WORD, p, W, t, gap, id);
}

const BLUEPRINT: LogoConcept = {
  id: "D2",
  number: 17,
  category: "D",
  name: "Blueprint",
  philosophy:
    "Outline capitals set on their construction lines with the dimensions still drawn in, as if the word were a part on the drawing board. It speaks for the engineering behind the software.",
  hasIcon: true,
  scores: {
    recognition: 6,
    originality: 7,
    legibility: 7,
    scalability: 4,
    premium: 8,
    relevance: 9,
  },
  full: (p) => render(blueprintWord(p)),
  mark: (p) => {
    const W = weightOf(p.weight, 20, 26, 30);
    const run = outlineRun(["G"], p, W, 7, 0, `${p.uid}-d2k`);
    const s = p.secondary;
    return squareMark(
      {
        width: 124,
        height: 104,
        node: (
          <g transform="translate(12 2)">
            <path
              d="M-12 0L112 0M-12 100L112 100"
              stroke={s}
              strokeWidth={4}
              fill="none"
            />
            {run.node}
          </g>
        ),
      },
      0.02
    );
  },
};

/* ------------------------------------------------------------------ */
/* D3  Module                                                          */
/* ------------------------------------------------------------------ */

/** 7-row bitmaps: "#" a module, "+" the accent module, "." an empty slot. */
const MODULES: Record<Letter, string[]> = {
  G: [".####", "#....", "#....", "#.+##", "#...#", "#...#", ".###."],
  U: ["#...#", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  N: ["#...#", "#...#", "##..#", "#.#.#", "#..##", "#...#", "#...#"],
  S: [".####", "#....", "#....", ".###.", "....#", "....#", "####."],
  E: ["####", "#...", "#...", "###.", "#...", "#...", "####"],
  M: ["#...#", "##.##", "#.#.#", "#...#", "#...#", "#...#", "#...#"],
  B: ["####.", "#...#", "#...#", "####.", "#...#", "#...#", "####."],
  L: ["#...", "#...", "#...", "#...", "#...", "#...", "####"],
};
const PITCH = 20;

function moduleGlyph(
  l: Letter,
  m: number,
  p: LogoParams,
  tray: boolean
): Glyph {
  const rows = MODULES[l];
  const r = m * 0.26; // corner radius of the module
  const slot = PITCH * 0.16; // the empty tray positions
  const cells: ReactNode[] = [];
  rows.forEach((line, y) => {
    [...line].forEach((c, x) => {
      const key = `${x}-${y}`;
      if (c === ".") {
        if (tray)
          cells.push(
            <rect
              key={key}
              x={num(x * PITCH + (m - slot) / 2)}
              y={num(y * PITCH + (m - slot) / 2)}
              width={num(slot)}
              height={num(slot)}
              fill={p.secondary}
              fillOpacity={0.55}
            />
          );
        return;
      }
      cells.push(
        <rect
          key={key}
          x={num(x * PITCH)}
          y={num(y * PITCH)}
          width={num(m)}
          height={num(m)}
          rx={num(r)}
          fill={c === "+" && tray ? p.secondary : p.primary}
        />
      );
    });
  });
  return { w: (rows[0].length - 1) * PITCH + m, node: <>{cells}</> };
}

function moduleLine(letters: Letter[], p: LogoParams, m: number): Block {
  // the gap keeps every letter on the grid at the default (one empty column)
  const cols = gapOf(p.spacing, 0.55, 1, 2.5);
  return setRow(
    letters.map((l) => moduleGlyph(l, m, p, p.showIcon)),
    cols * PITCH + PITCH - m,
    6 * PITCH + m
  );
}

function moduleWord(p: LogoParams): Block {
  const m = PITCH * weightOf(p.weight, 0.5, 0.78, 0.97);
  if (p.layout === "stacked")
    return column(
      [moduleLine(GUN, p, m), moduleLine(SEMBLE, p, m)],
      2 * PITCH - m,
      "left"
    );
  return moduleLine(WORD, p, m);
}

const MODULE: LogoConcept = {
  id: "D3",
  number: 18,
  category: "D",
  name: "Module",
  philosophy:
    "Every letter is assembled from one repeated part laid out on a tray, with the empty slots still showing. Building from standard modules is the logic of configuring a firearm from compatible parts.",
  hasIcon: true,
  scores: {
    recognition: 7,
    originality: 6,
    legibility: 8,
    scalability: 8,
    premium: 6,
    relevance: 7,
  },
  full: (p) => render(moduleWord(p)),
  mark: (p) => {
    const m = PITCH * weightOf(p.weight, 0.66, 0.8, 0.94);
    const g = moduleGlyph("G", m, { ...p, secondary: p.secondary }, true);
    return squareMark(
      { node: g.node, width: g.w, height: 6 * PITCH + m },
      0.06
    );
  },
};

/* ------------------------------------------------------------------ */
/* D4  Extrude                                                         */
/* ------------------------------------------------------------------ */

/** A corner: x, y and the radius it is rounded by (0 = sharp). */
type Corner = [number, number, number];

/** Turn a list of corners into a polygon, rounding the corners that ask for it. */
function rounded(cs: Corner[], steps = 6): Pt[] {
  const out: Pt[] = [];
  const n = cs.length;
  cs.forEach(([x, y, r], i) => {
    if (r <= 0) {
      out.push([x, y]);
      return;
    }
    const [px, py] = cs[(i - 1 + n) % n];
    const [nx, ny] = cs[(i + 1) % n];
    const li = Math.hypot(px - x, py - y);
    const lo = Math.hypot(nx - x, ny - y);
    const d = Math.min(r, li / 2, lo / 2);
    const a: Pt = [x + ((px - x) / li) * d, y + ((py - y) / li) * d];
    const b: Pt = [x + ((nx - x) / lo) * d, y + ((ny - y) / lo) * d];
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      out.push([
        (1 - u) ** 2 * a[0] + 2 * (1 - u) * u * x + u * u * b[0],
        (1 - u) ** 2 * a[1] + 2 * (1 - u) * u * y + u * u * b[1],
      ]);
    }
  });
  return out;
}

/** Front faces of the heavy capitals: an outer contour, then any counters. */
function solidLetters(W: number): Record<Letter, { w: number; c: Pt[][] }> {
  const Wh = W * 0.82; // horizontals are a little lighter, so the counters stay open
  const Ro = 34; // outer corner radius of the round letters
  const Ri = Math.max(0, Ro - W);
  const grow = (base: number) => base + (W - 25) * 0.6;

  const gw = grow(88);
  const bt = 50 - W * 0.3;
  const bh = W * 0.75;
  const G = rounded([
    [gw, 0, 0],
    [0, 0, Ro],
    [0, 100, Ro],
    [gw, 100, Ro],
    [gw, bt, 0],
    [gw * 0.53, bt, 0],
    [gw * 0.53, bt + bh, 0],
    [gw - W, bt + bh, 0],
    [gw - W, 100 - Wh, Ri],
    [W, 100 - Wh, Ri],
    [W, Wh, Ri],
    [gw, Wh, 0],
  ]);

  const uw = grow(86);
  const U = rounded([
    [0, 0, 0],
    [W, 0, 0],
    [W, 100 - Wh, Ri],
    [uw - W, 100 - Wh, Ri],
    [uw - W, 0, 0],
    [uw, 0, 0],
    [uw, 100, Ro],
    [0, 100, Ro],
  ]);

  const nw = 70 + W * 0.7;
  const na = W * 1.2; // flat top of the diagonal
  const nyb = (100 * (nw - na - W)) / (nw - 2 * na + 1.25 * W);
  const N: Pt[] = [
    [0, 100],
    [0, 0],
    [na, 0],
    [nw - W, nyb],
    [nw - W, 0],
    [nw, 0],
    [nw, 100],
    [nw - na, 100],
    [W, 100 - nyb],
    [W, 100],
  ];

  const mw = 92 + W * 0.9;
  const ma = W * 1.15;
  const ym = 40 - (W - 25) * 1.5; // the V's upper vertex
  const slope = ym / (mw / 2 - ma);
  const yv = (1.3 * W - ma + W) * slope;
  const yvb = yv + slope * (mw / 2 - W);
  const M: Pt[] = [
    [0, 100],
    [0, 0],
    [ma, 0],
    [mw / 2, ym],
    [mw - ma, 0],
    [mw, 0],
    [mw, 100],
    [mw - W, 100],
    [mw - W, yv],
    [mw / 2, yvb],
    [W, yv],
    [W, 100],
  ];

  const sw = grow(84);
  const Rm = Ro * 0.7;
  const Rmi = Math.max(0, Rm - W);
  const S = rounded([
    [sw, 0, 0],
    [0, 0, Ro],
    [0, 50 + Wh / 2, Rm],
    [sw - W, 50 + Wh / 2, Rmi],
    [sw - W, 100 - Wh, Ri],
    [0, 100 - Wh, 0],
    [0, 100, 0],
    [sw, 100, Ro],
    [sw, 50 - Wh / 2, Rm],
    [W, 50 - Wh / 2, Rmi],
    [W, Wh, Ri],
    [sw, Wh, 0],
  ]);

  const ew = grow(72);
  const E: Pt[] = [
    [0, 0],
    [ew, 0],
    [ew, Wh],
    [W, Wh],
    [W, 50 - Wh / 2],
    [ew - 8, 50 - Wh / 2],
    [ew - 8, 50 + Wh / 2],
    [W, 50 + Wh / 2],
    [W, 100 - Wh],
    [ew, 100 - Wh],
    [ew, 100],
    [0, 100],
  ];

  const bw = grow(84);
  const bu = bw - 8; // upper bowl width
  const e = Wh * 0.35;
  const wx = bw - W * 0.9; // the waist notch
  const B = rounded([
    [0, 0, 0],
    [bu, 0, Ro * 0.8],
    [bu, 50 - e, Ro * 0.8],
    [wx, 50, 0],
    [bw, 50 + e, Ro * 0.9],
    [bw, 100, Ro * 0.9],
    [0, 100, 0],
  ]);
  const bUpper = rounded([
    [W, Wh, 0],
    [bu - W, Wh, Ri * 0.8],
    [bu - W, 50 - Wh / 2, Ri * 0.8],
    [W, 50 - Wh / 2, 0],
  ]);
  const bLower = rounded([
    [W, 50 + Wh / 2, 0],
    [bw - W, 50 + Wh / 2, Ri * 0.9],
    [bw - W, 100 - Wh, Ri * 0.9],
    [W, 100 - Wh, 0],
  ]);

  const lw = grow(66);
  const L: Pt[] = [
    [0, 0],
    [W, 0],
    [W, 100 - Wh],
    [lw, 100 - Wh],
    [lw, 100],
    [0, 100],
  ];

  return {
    G: { w: gw, c: [G] },
    U: { w: uw, c: [U] },
    N: { w: nw, c: [N] },
    S: { w: sw, c: [S] },
    E: { w: ew, c: [E] },
    M: { w: mw, c: [M] },
    B: { w: bw, c: [B, bUpper, bLower] },
    L: { w: lw, c: [L] },
  };
}

/**
 * The depth of a letter: the face swept along v. One path holds every side
 * quad (all wound positively) and the back face (outer positive, counters
 * negative), so with the nonzero rule it fills exactly the swept solid and
 * shows no seams between the quads.
 */
function depthPath(contours: Pt[][], v: Pt): string {
  const quads: Pt[][] = [];
  for (const c of contours)
    c.forEach((a, i) => {
      const b = c[(i + 1) % c.length];
      const q: Pt[] = [
        a,
        b,
        [b[0] + v[0], b[1] + v[1]],
        [a[0] + v[0], a[1] + v[1]],
      ];
      if (Math.abs(signedArea(q)) > 1e-3) quads.push(wound(q));
    });
  const back = contours.map((c, i) =>
    wound(
      c.map(([x, y]): Pt => [x + v[0], y + v[1]]),
      i === 0
    )
  );
  return contourPath([...back, ...quads]);
}

function extrudedLine(
  letters: Letter[],
  p: LogoParams,
  W: number,
  depth: number,
  gap: number
): Block {
  const sl = solidLetters(W);
  // receding up and to the right, about 35 degrees
  const v: Pt = [depth * 0.82, -depth * 0.57];
  const backs: ReactNode[] = [];
  const fronts: ReactNode[] = [];
  let x = 0;
  letters.forEach((l, i) => {
    const { w, c } = sl[l];
    const t = `translate(${num(x)} ${num(-v[1])})`;
    if (depth > 0)
      backs.push(
        // biome-ignore lint/suspicious/noArrayIndexKey: letter order is the identity
        <path key={i} transform={t} d={depthPath(c, v)} fill={p.secondary} />
      );
    fronts.push(
      <path
        // biome-ignore lint/suspicious/noArrayIndexKey: letter order is the identity
        key={i}
        transform={t}
        d={contourPath(c)}
        fill={p.primary}
        fillRule="evenodd"
      />
    );
    x += w + gap;
  });
  return {
    width: x - gap + v[0],
    height: 100 - v[1],
    node: (
      <>
        {backs}
        {fronts}
      </>
    ),
  };
}

function extrudedWord(p: LogoParams): Block {
  const W = weightOf(p.weight, 18, 25, 32);
  const depth = p.showIcon ? 14 : 0;
  const gap = gapOf(p.spacing, 4, 10, 30) + depth * 0.45;
  if (p.layout === "stacked")
    return column(
      [
        extrudedLine(GUN, p, W, depth, gap),
        extrudedLine(SEMBLE, p, W, depth, gap),
      ],
      12,
      "left"
    );
  return extrudedLine(WORD, p, W, depth, gap);
}

const EXTRUDE: LogoConcept = {
  id: "D4",
  number: 19,
  category: "D",
  name: "Extrude",
  philosophy:
    "Heavy capitals pushed out into solid blocks, as if machined or printed from the 2D letters. Turning flat into three-dimensional is exactly what the product does for a firearm.",
  hasIcon: true,
  scores: {
    recognition: 7,
    originality: 6,
    legibility: 8,
    scalability: 6,
    premium: 6,
    relevance: 8,
  },
  full: (p) => render(extrudedWord(p)),
  mark: (p) => {
    const W = weightOf(p.weight, 22, 28, 33);
    return squareMark(extrudedLine(["G"], p, W, 18, 0), 0.04);
  },
};

/* ------------------------------------------------------------------ */
/* D5  Cylinder Monogram                                               */
/* ------------------------------------------------------------------ */

/** The badge, 100 across: a thick ring open as a G, with chamber holes, and the bar. */
function cylinder(p: LogoParams): Block {
  const ri = weightOf(p.weight, 27, 22, 17); // the bore
  const wall = 50 - ri;
  const rc = (50 + ri) / 2; // circle the holes sit on
  const rh = wall * 0.3;
  const bar = wall * 0.52;
  const yb = 50 - bar / 2; // the aperture is cut flat along the top of the bar
  const d = 50 - yb;
  const top = (-70 * Math.PI) / 180; // the aperture's upper cut
  const ox = 50 + Math.sqrt(50 * 50 - d * d);
  const ix = 50 + Math.sqrt(ri * ri - d * d);
  const ring = `M${num(ox)} ${num(yb)}A50 50 0 1 1 ${num(50 + 50 * Math.cos(top))} ${num(50 + 50 * Math.sin(top))}L${num(50 + ri * Math.cos(top))} ${num(50 + ri * Math.sin(top))}A${num(ri)} ${num(ri)} 0 1 0 ${num(ix)} ${num(yb)}Z`;
  // six chamber positions; the one in the aperture is cut away with it
  const holes = [1, 2, 3, 4, 5]
    .map((k) => {
      const a = ((-40 + 60 * k) * Math.PI) / 180;
      const cx = 50 + rc * Math.cos(a);
      const cy = 50 + rc * Math.sin(a);
      return `M${num(cx - rh)} ${num(cy)}A${num(rh)} ${num(rh)} 0 1 0 ${num(cx + rh)} ${num(cy)}A${num(rh)} ${num(rh)} 0 1 0 ${num(cx - rh)} ${num(cy)}Z`;
    })
    .join("");
  const yb2 = yb + bar;
  const ix2 = 50 + Math.sqrt(ri * ri - (yb2 - 50) ** 2);
  const barPath = `M50 ${num(yb)}L${num(ix)} ${num(yb)}A${num(ri)} ${num(ri)} 0 0 1 ${num(ix2)} ${num(yb2)}L50 ${num(yb2)}Z`;
  return {
    width: 100,
    height: 100,
    node: (
      <>
        <path d={ring + holes} fill={p.primary} fillRule="evenodd" />
        <path d={barPath} fill={p.secondary} />
      </>
    ),
  };
}

/** A condensed, square-cut monoline for the small wordmark. Cap height H. */
function industrialGlyphs(
  s: number,
  H: number
): Record<Letter, { d: string; w: number; fill?: Pt[] }> {
  const c = 3 + s * 0.3; // corner cut
  const f = (n: number) => num(n);
  const y0 = s / 2;
  const y1 = H - s / 2;
  const ym = H * 0.49;
  const sa = s * 1.35; // horizontal width of a diagonal
  const g = (w: number, build: (x0: number, x1: number) => string) => ({
    w,
    d: build(s / 2, w - s / 2),
  });
  const P = (pts: Pt[]) =>
    `M${pts.map(([x, y]) => `${f(x)} ${f(y)}`).join("L")}`;
  return {
    G: g(19, (x0, x1) =>
      P([
        [x1, y0],
        [x0 + c, y0],
        [x0, y0 + c],
        [x0, y1 - c],
        [x0 + c, y1],
        [x1 - c, y1],
        [x1, y1 - c],
        [x1, ym],
        [(x0 + x1) / 2 + 0.5, ym],
      ])
    ),
    U: g(19, (x0, x1) =>
      P([
        [x0, y0],
        [x0, y1 - c],
        [x0 + c, y1],
        [x1 - c, y1],
        [x1, y1 - c],
        [x1, y0],
      ])
    ),
    N: {
      ...g(
        19,
        (x0, x1) => `M${f(x0)} ${f(y0)}V${f(y1)}M${f(x1)} ${f(y0)}V${f(y1)}`
      ),
      fill: [
        [0, 0],
        [sa, 0],
        [19, H],
        [19 - sa, H],
      ],
    },
    S: g(18, (x0, x1) =>
      P([
        [x1, y0],
        [x0 + c, y0],
        [x0, y0 + c],
        [x0, ym - c * 0.7],
        [x0 + c * 0.7, ym],
        [x1 - c * 0.7, ym],
        [x1, ym + c * 0.7],
        [x1, y1 - c],
        [x1 - c, y1],
        [x0, y1],
      ])
    ),
    E: g(
      15,
      (x0, x1) =>
        `${P([
          [x1, y0],
          [x0, y0],
          [x0, y1],
          [x1, y1],
        ])}${P([
          [x0, ym],
          [x1 - 1.5, ym],
        ])}`
    ),
    M: {
      ...g(
        23,
        (x0, x1) => `M${f(x0)} ${f(y0)}V${f(y1)}M${f(x1)} ${f(y0)}V${f(y1)}`
      ),
      // a chevron whose point stops a little above the base line
      fill: [
        [0, 0],
        [11.5, H * 0.72],
        [23, 0],
        [23 - sa, 0],
        [11.5, H * 0.72 - sa * ((H * 0.72) / 11.5)],
        [sa, 0],
      ],
    },
    B: g(
      18,
      (x0, x1) =>
        `${P([
          [x0, y1],
          [x0, y0],
          [x1 - 1.5 - c, y0],
          [x1 - 1.5, y0 + c],
          [x1 - 1.5, ym - c * 0.7],
          [x1 - 1.5 - c * 0.7, ym],
          [x0, ym],
        ])}${P([
          [x0, ym],
          [x1 - c * 0.7, ym],
          [x1, ym + c * 0.7],
          [x1, y1 - c],
          [x1 - c, y1],
          [x0, y1],
        ])}`
    ),
    L: g(14, (x0, x1) =>
      P([
        [x0, y0],
        [x0, y1],
        [x1, y1],
      ])
    ),
  };
}

function industrialWord(p: LogoParams): Block {
  const H = 30;
  const s = weightOf(p.weight, 3.6, 5, 6.4);
  const gap = gapOf(p.spacing, 2.5, 5.5, 13);
  const ig = industrialGlyphs(s, H);
  return setRow(
    WORD.map((l) => ({
      w: ig[l].w,
      node: (
        <>
          <path
            d={ig[l].d}
            fill="none"
            stroke={p.primary}
            strokeWidth={num(s)}
            strokeLinecap="square"
            strokeLinejoin="miter"
          />
          {ig[l].fill ? (
            <polygon points={pointList(ig[l].fill ?? [])} fill={p.primary} />
          ) : null}
        </>
      ),
    })),
    gap,
    H
  );
}

function cylinderLogo(p: LogoParams): Block {
  const word = industrialWord(p);
  if (!p.showIcon) return word;
  const badge = cylinder(p);
  if (p.layout === "stacked") {
    const small = scaled(word, 0.62);
    return column([badge, small], gapOf(p.spacing, 10, 14, 22), "center");
  }
  return row([badge, word], gapOf(p.spacing, 12, 18, 30));
}

const CYLINDER: LogoConcept = {
  id: "D5",
  number: 20,
  category: "D",
  name: "Cylinder Monogram",
  philosophy:
    "A machined cylinder seen end-on, with evenly bored chambers; the gap in the ring and the bar into the bore make it a G. The badge is the brand, with the name set small and square-cut beside it.",
  hasIcon: true,
  scores: {
    recognition: 9,
    originality: 7,
    legibility: 7,
    scalability: 8,
    premium: 8,
    relevance: 7,
  },
  full: (p) => render(cylinderLogo(p)),
  mark: (p) => squareMark(cylinder(p), 0.02),
};

/** Category D, experimental typography. */
export const CATEGORY_D: LogoConcept[] = [
  EXPLODED,
  BLUEPRINT,
  MODULE,
  EXTRUDE,
  CYLINDER,
];
