import type { ReactNode } from "react";
import {
  type Block,
  column,
  type Glyph,
  gapOf,
  type Letter,
  render,
  round,
  squareMark,
  WORD,
  weightOf,
} from "./kit";
import type { LogoConcept, LogoParams } from "./types";

/*
 * Category B, futuristic wordmarks. Five alphabets, each drawn from its own
 * idea; the word is the logo. Every glyph is drawn on a cap height of 100 with
 * its outer top-left corner at (0, 0).
 */

const CAP = 100;
const GUN: Letter[] = ["G", "U", "N"];
const SEMBLE: Letter[] = ["S", "E", "M", "B", "L", "E"];

type Pt = [number, number];
const pts = (a: Pt[]) => a.map(([x, y]) => `${round(x)},${round(y)}`).join(" ");
/** Path data with every number rounded: d`M${x} ${y}`. */
const d = (s: TemplateStringsArray, ...v: number[]) =>
  s.reduce((acc, str, i) => acc + str + (i < v.length ? round(v[i]) : ""), "");

/** A glyph or a ligature: its width, and optional cut-outs for a mask. */
interface Piece extends Glyph {
  key: string;
  /** Polygons removed from the line (B2's terminals and slices). */
  cuts?: Pt[][];
}
interface Line extends Block {
  cuts: Pt[][];
}

/** Set pieces on one line; `kern` adds to the gap between a pair. */
function setLine(
  pieces: Piece[],
  gap: number,
  kern: (a: string, b: string) => number = () => 0
): Line {
  let x = 0;
  const parts: ReactNode[] = [];
  const cuts: Pt[][] = [];
  pieces.forEach((g, i) => {
    if (i > 0) x += gap + kern(pieces[i - 1].key, g.key);
    parts.push(
      // biome-ignore lint/suspicious/noArrayIndexKey: glyph order is the identity
      <g key={i} transform={`translate(${round(x)} 0)`}>
        {g.node}
      </g>
    );
    for (const c of g.cuts ?? [])
      cuts.push(c.map(([px, py]) => [px + x, py] as Pt));
    x += g.w;
  });
  return { node: <>{parts}</>, width: x, height: CAP, cuts };
}

/** One line, or GUN over SEMBLE when stacked. */
function wordmark(
  p: LogoParams,
  line: (letters: Letter[], i: number) => Block,
  lineGap: number
): Block {
  if (p.layout === "stacked")
    return column([line(GUN, 0), line(SEMBLE, 1)], lineGap, "center");
  return line(WORD, 0);
}

/** A monoline glyph drawn as one stroked path. */
function stroked(
  key: string,
  w: number,
  path: string,
  ink: string,
  W: number,
  round_ = false
): Piece {
  return {
    key,
    w,
    node: (
      <path
        d={path}
        fill="none"
        stroke={ink}
        strokeWidth={round(W)}
        strokeLinecap={round_ ? "round" : "butt"}
        strokeLinejoin={round_ ? "round" : "miter"}
        strokeMiterlimit={4}
      />
    ),
  };
}

/**
 * The outline of an N with a diagonal of perpendicular width `Wd` and stems
 * `Ws` wide. The diagonal runs corner to corner: its lower edge starts at the
 * top-left corner and its upper edge ends at the bottom-right corner. `tl` and
 * `br` are optional corner cuts [horizontal leg, vertical leg].
 */
function nOutline(w: number, Ws: number, Wd: number, tl: Pt, br: Pt): Pt[] {
  // the diagonal's horizontal width ux depends on its slope: iterate to a fixed point
  let ux = Wd * 1.5;
  let m = 1;
  for (let i = 0; i < 12; i++) {
    m = CAP / (w - ux);
    ux = (Wd * Math.sqrt(1 + m * m)) / m;
  }
  m = CAP / (w - ux);
  const cl = (c: Pt): Pt => [
    Math.min(c[0], ux * 0.8),
    Math.min(c[1], ux * 0.8 * (c[1] / Math.max(c[0], 1e-6))),
  ];
  const [th, tv] = cl(tl);
  const [bh, bv] = cl(br);
  return [
    [0, CAP],
    [0, tv],
    [th, 0],
    [ux, 0],
    [w - Ws, m * (w - Ws - ux)],
    [w - Ws, 0],
    [w, 0],
    [w, CAP - bv],
    [w - bh, CAP],
    [w - ux, CAP],
    [Ws, m * Ws],
    [Ws, CAP],
  ];
}

/**
 * The outline of an M: two stems and a V whose point reaches `yb`. The V's
 * outer edges start at the top corners. `tl` / `tr` are optional corner cuts.
 */
function mOutline(
  w: number,
  Ws: number,
  Wd: number,
  yb: number,
  tl: Pt,
  tr: Pt
): Pt[] {
  const m = yb / (w / 2);
  const ux = (Wd * Math.sqrt(1 + m * m)) / m;
  const yt = m * (w / 2 - ux);
  return [
    [0, CAP],
    [0, tl[1]],
    [tl[0], 0],
    [ux, 0],
    [w / 2, yt],
    [w - ux, 0],
    [w - tr[0], 0],
    [w, tr[1]],
    [w, CAP],
    [w - Ws, CAP],
    [w - Ws, m * Ws],
    [w / 2, yb],
    [Ws, m * Ws],
    [Ws, CAP],
  ];
}

const poly = (key: string, w: number, outline: Pt[], ink: string): Piece => ({
  key,
  w,
  node: <polygon points={pts(outline)} fill={ink} />,
});

/* ------------------------------------------------------------------ */
/* B1  Chamfer: wide machined capitals, every outside corner cut 45°   */
/* ------------------------------------------------------------------ */

function chamferAlphabet(W: number, ink: string): Record<Letter, Piece> {
  const a = W / 2;
  const t = a;
  const b = CAP - a;
  const l = a;
  // one chamfer for the whole alphabet, measured on the outside edge
  // the same cut on the stroke's centre line (a 45° cut moves in by W(1 - 1/√2) per side),
  // kept small enough to fit the half-height bowls of S and B twice over
  const k = Math.min(18 + 0.4 * W - W * (1 - Math.SQRT1_2), (48 - a) * 0.36);
  const c = k + W * (1 - Math.SQRT1_2);
  const s = (key: string, w: number, path: string) =>
    stroked(key, w, path, ink, W);

  const G = (() => {
    const w = 150;
    const r = w - a;
    // the bar drops as the weight grows so the aperture above it stays open
    const m = 46 + 0.5 * W;
    return s(
      "G",
      w,
      d`M${w} ${t}L${l + k} ${t}L${l} ${t + k}L${l} ${b - k}L${l + k} ${b}L${r - k} ${b}L${r} ${b - k}L${r} ${m}L${w * 0.53} ${m}`
    );
  })();
  const U = (() => {
    const w = 138;
    const r = w - a;
    return s(
      "U",
      w,
      d`M${l} 0L${l} ${b - k}L${l + k} ${b}L${r - k} ${b}L${r} ${b - k}L${r} 0`
    );
  })();
  const cut: Pt = [c, c];
  const N = poly("N", 140, nOutline(140, W, W * 1.06, cut, cut), ink);
  const S = (() => {
    const w = 140;
    const r = w - a;
    const m = 50;
    return s(
      "S",
      w,
      d`M${w} ${t}L${l + k} ${t}L${l} ${t + k}L${l} ${m - k}L${l + k} ${m}L${r - k} ${m}L${r} ${m + k}L${r} ${b - k}L${r - k} ${b}L0 ${b}`
    );
  })();
  const E = (() => {
    const w = 118;
    return s(
      "E",
      w,
      d`M${w} ${t}L${l + k} ${t}L${l} ${t + k}L${l} ${b - k}L${l + k} ${b}L${w} ${b}M${l} 50L${w - 8} 50`
    );
  })();
  const M = poly("M", 172, mOutline(172, W, W * 1.06, 80, cut, cut), ink);
  const B = (() => {
    const w = 140;
    const r = w - a;
    const ru = r - 10; // the upper bowl is a little narrower
    const m = 48;
    return s(
      "B",
      w,
      d`M${l} ${m}L${l} ${t + k}L${l + k} ${t}L${ru - k} ${t}L${ru} ${t + k}L${ru} ${m - k}L${ru - k} ${m}Z` +
        d`M${l} ${m}L${r - k} ${m}L${r} ${m + k}L${r} ${b - k}L${r - k} ${b}L${l + k} ${b}L${l} ${b - k}Z`
    );
  })();
  const L = (() => {
    const w = 112;
    return s("L", w, d`M${l} 0L${l} ${b - k}L${l + k} ${b}L${w} ${b}`);
  })();
  return { G, U, N, S, E, M, B, L };
}

function chamferWord(p: LogoParams): Block {
  const W = weightOf(p.weight, 12, 22, 29);
  const gap = gapOf(p.spacing, 5, 16, 46);
  const g = chamferAlphabet(W, p.primary);
  // the open top of the L leaves a hole before the E
  const kern = (x: string, y: string) => (x === "L" && y === "E" ? -8 : 0);
  return wordmark(
    p,
    (ls) =>
      setLine(
        ls.map((l) => g[l]),
        gap,
        kern
      ),
    30
  );
}

const CHAMFER: LogoConcept = {
  id: "B1",
  number: 6,
  category: "B",
  name: "Chamfer",
  philosophy:
    "Wide, squared capitals with every outside corner cut at the same 45 degrees, like a part milled from solid billet. It says precision engineering without needing a symbol.",
  hasIcon: false,
  scores: {
    recognition: 7,
    originality: 6,
    legibility: 9,
    scalability: 9,
    premium: 8,
    relevance: 8,
  },
  full: (p) => render(chamferWord(p)),
  mark: (p) => {
    const W = weightOf(p.weight, 16, 24, 32);
    const G = chamferAlphabet(W, p.primary).G;
    return squareMark({ node: G.node, width: G.w, height: CAP }, 0.06);
  },
};

/* ------------------------------------------------------------------ */
/* B2  Slipstream: italic, one cut angle for terminals, corners, slice */
/* ------------------------------------------------------------------ */

/** The one angle of B2, in the upright drawing frame (the italic shear is applied after). */
const SLIP = (60 * Math.PI) / 180;
const SLIP_COS = Math.cos(SLIP);
const SLIP_SIN = Math.sin(SLIP);
const SLIP_COT = SLIP_COS / SLIP_SIN;
/** Italic lean, 12 degrees. */
const SLANT = Math.tan((12 * Math.PI) / 180);

function slipAlphabet(W: number, ink: string): Record<Letter, Piece> {
  const a = W / 2;
  const t = a;
  const b = CAP - a;
  const l = a;
  // corner cut on the centre line: horizontal and vertical legs at the one angle
  const kh = 6 + 0.28 * W;
  const kv = kh * Math.tan(SLIP);
  // the same cut on the outside edge, for the filled N and M
  const cvo = kv + a * (1 + Math.tan(SLIP) - 1 / Math.cos(SLIP));
  const outer: Pt = [cvo / Math.tan(SLIP), cvo];
  // the slice through every letter, as wide as a hairline of the stroke
  const sw = Math.max(2.6, W * 0.26);

  const onLine = (x0: number, y0: number, u: number): Pt => [
    x0 + u * SLIP_COS,
    y0 - u * SLIP_SIN,
  ];
  /** Cut the right end of a horizontal bar on the line through (x0, y0); the bar is drawn to x0 + a·cot + 1. */
  const endR = (x0: number, y0: number): Pt[] => {
    const xe = x0 + a * SLIP_COT + 2;
    const top = onLine(x0, y0, (a + 1) / SLIP_SIN);
    const bot = onLine(x0, y0, -(a + 1) / SLIP_SIN);
    return [top, [xe, top[1]], [xe, bot[1]], bot];
  };
  const endL = (x0: number, y0: number): Pt[] => {
    const xs = x0 - a * SLIP_COT - 2;
    const top = onLine(x0, y0, (a + 1) / SLIP_SIN);
    const bot = onLine(x0, y0, -(a + 1) / SLIP_SIN);
    return [top, [xs, top[1]], [xs, bot[1]], bot];
  };
  /** The slice: a thin band on the one angle through (xc, 50). */
  const slice = (xc: number): Pt[] => {
    const L = 50 / SLIP_SIN + 1;
    const nx = (SLIP_SIN * sw) / 2;
    const ny = (SLIP_COS * sw) / 2;
    const p1 = onLine(xc, 50, L);
    const p2 = onLine(xc, 50, -L);
    return [
      [p1[0] + nx, p1[1] + ny],
      [p2[0] + nx, p2[1] + ny],
      [p2[0] - nx, p2[1] - ny],
      [p1[0] - nx, p1[1] - ny],
    ];
  };
  // right terminals end with their top tip at the glyph's edge
  const tipR = (w: number) => w - a * SLIP_COT - 1;
  const tipL = a * SLIP_COT + 1;
  const s = (key: string, w: number, path: string, cuts: Pt[][]): Piece => ({
    ...stroked(key, w, path, ink, W),
    cuts,
  });

  const G = (() => {
    const w = 94;
    const r = w - a;
    const m = 52 + 0.3 * W;
    const bx = w * 0.5;
    return s(
      "G",
      w,
      d`M${w} ${t}L${l + kh} ${t}L${l} ${t + kv}L${l} ${b}L${r - kh} ${b}L${r} ${b - kv}L${r} ${m}L${bx - a * SLIP_COT - 2} ${m}`,
      [endR(tipR(w), t), endL(bx, m), slice(w * 0.42)]
    );
  })();
  const U = (() => {
    const w = 86;
    const r = w - a;
    return s(
      "U",
      w,
      d`M${l} 0L${l} ${b}L${r - kh} ${b}L${r} ${b - kv}L${r} 0`,
      [slice(w * 0.5)]
    );
  })();
  const N: Piece = {
    ...poly("N", 90, nOutline(90, W, W * 1.04, outer, outer), ink),
    cuts: [slice(45)],
  };
  const S = (() => {
    const w = 88;
    const r = w - a;
    const m = 49;
    return s(
      "S",
      w,
      d`M${w} ${t}L${l + kh} ${t}L${l} ${t + kv}L${l} ${m}L${r} ${m}L${r} ${b - kv}L${r - kh} ${b}L0 ${b}`,
      [endR(tipR(w), t), endL(tipL, b), slice(w * 0.5)]
    );
  })();
  const E = (() => {
    const w = 76;
    return s(
      "E",
      w,
      d`M${w} ${t}L${l + kh} ${t}L${l} ${t + kv}L${l} ${b}L${w} ${b}M${l} 50L${w - 6} 50`,
      [endR(tipR(w), t), endR(tipR(w - 6), 50), endR(tipR(w), b), slice(48)]
    );
  })();
  const M: Piece = {
    ...poly("M", 108, mOutline(108, W, W * 1.04, 78, outer, [0, 0]), ink),
    cuts: [slice(54)],
  };
  const B = (() => {
    const w = 88;
    const r = w - a;
    const ru = r - 6;
    const m = 48;
    return s(
      "B",
      w,
      d`M${l} ${m}L${l} ${t + kv}L${l + kh} ${t}L${ru} ${t}L${ru} ${m - kv}L${ru - kh} ${m}Z` +
        d`M${l} ${m}L${r} ${m}L${r} ${b - kv}L${r - kh} ${b}L${l} ${b}Z`,
      [slice(w * 0.5)]
    );
  })();
  const L = (() => {
    const w = 70;
    return s("L", w, d`M${l} 0L${l} ${b}L${w} ${b}`, [
      endR(tipR(w), b),
      slice(58),
    ]);
  })();
  return { G, U, N, S, E, M, B, L };
}

/** A line of B2: masked for the cuts, then sheared into italic. */
function slipLine(pieces: Piece[], gap: number, id: string): Block {
  const line = setLine(pieces, gap, (x, y) =>
    x === "L" && y === "E" ? -6 : 0
  );
  const lean = CAP * SLANT;
  return {
    width: line.width + lean,
    height: CAP,
    node: (
      <g transform={`translate(${round(lean)} 0) skewX(-12)`}>
        <defs>
          <mask
            id={id}
            maskUnits="userSpaceOnUse"
            x={-20}
            y={-20}
            width={round(line.width + 40)}
            height={CAP + 40}
          >
            <rect
              x={-20}
              y={-20}
              width={round(line.width + 40)}
              height={CAP + 40}
              fill="white"
            />
            {line.cuts.map((c, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: cut order is the identity
              <polygon key={i} points={pts(c)} fill="black" />
            ))}
          </mask>
        </defs>
        <g mask={`url(#${id})`}>{line.node}</g>
      </g>
    ),
  };
}

const slipWeight = (p: LogoParams) => weightOf(p.weight, 11, 19, 27);

function slipWord(p: LogoParams): Block {
  const W = slipWeight(p);
  const gap = gapOf(p.spacing, 3, 9, 32);
  const g = slipAlphabet(W, p.primary);
  return wordmark(
    p,
    (ls, i) =>
      slipLine(
        ls.map((l) => g[l]),
        gap,
        `${p.uid}-b2-${i}-${Math.round(gap * 10)}`
      ),
    24
  );
}

const SLIPSTREAM: LogoConcept = {
  id: "B2",
  number: 7,
  category: "B",
  name: "Slipstream",
  philosophy:
    "A forward-leaning word in which every terminal, every corner cut and one fine slice through each letter share a single angle, so the name reads as moving. Speed and direction for a brand about seeing a build come together.",
  hasIcon: false,
  scores: {
    recognition: 7,
    originality: 7,
    legibility: 7,
    scalability: 6,
    premium: 7,
    relevance: 7,
  },
  full: (p) => render(slipWord(p)),
  mark: (p) => {
    const W = weightOf(p.weight, 15, 22, 29);
    const G = slipAlphabet(W, p.primary).G;
    const b = slipLine([G], 0, `${p.uid}-b2-mark`);
    return squareMark(b, 0.04);
  },
};

/* ------------------------------------------------------------------ */
/* B3  Linked: condensed monoline with shared strokes                  */
/* ------------------------------------------------------------------ */

/**
 * Five pieces for nine letters: G, UN (one stem shared), S, EMB (E's top arm
 * runs into M, M's last stem is B's stem) and LE (L's foot is E's base).
 */
function linkedPieces(W: number, gap: number, ink: string) {
  const a = W / 2;
  const t = a;
  const b = CAP - a;
  const s = (key: string, w: number, path: string) =>
    stroked(key, w, path, ink, W, true);
  // one corner radius for every bowl
  const R = Math.min(17, (50 - a - t) / 2 - 0.5);

  const G = (() => {
    const w = 66;
    const gl = a;
    const gr = w - a;
    const m = 52 + 0.3 * W;
    return s(
      "G",
      w,
      d`M${gr} ${t + R}A${R} ${R} 0 0 0 ${gr - R} ${t}L${gl + R} ${t}A${R} ${R} 0 0 0 ${gl} ${t + R}L${gl} ${b - R}A${R} ${R} 0 0 0 ${gl + R} ${b}L${gr - R} ${b}A${R} ${R} 0 0 0 ${gr} ${b - R}L${gr} ${m}L${w * 0.52} ${m}`
    );
  })();

  const UN = (() => {
    const uw = 60;
    const nw = 62;
    const ul = a;
    const sx = uw - a; // the shared stem
    const nr = sx + nw - W;
    return s(
      "UN",
      uw + nw - W,
      d`M${ul} ${t}L${ul} ${b - R}A${R} ${R} 0 0 0 ${ul + R} ${b}L${sx - R} ${b}A${R} ${R} 0 0 0 ${sx} ${b - R}L${sx} ${t}L${nr} ${b}L${nr} ${t}`
    );
  })();

  const S = (() => {
    const w = 60;
    const sl = a;
    const sr = w - a;
    const m = 49;
    return s(
      "S",
      w,
      d`M${sr} ${t + R}A${R} ${R} 0 0 0 ${sr - R} ${t}L${sl + R} ${t}A${R} ${R} 0 0 0 ${sl} ${t + R}L${sl} ${m - R}A${R} ${R} 0 0 0 ${sl + R} ${m}L${sr - R} ${m}A${R} ${R} 0 0 1 ${sr} ${m + R}L${sr} ${b - R}A${R} ${R} 0 0 1 ${sr - R} ${b}L${sl + R} ${b}A${R} ${R} 0 0 1 ${sl} ${b - R}`
    );
  })();

  const EMB = (() => {
    const ew = 52;
    const mw = 76;
    const bw = 58;
    const el = a;
    const ml = ew + gap + a; // M's first stem: E's top arm runs into it
    const mr = ml + mw - W; // M's last stem, which is also B's stem
    const mc = (ml + mr) / 2;
    const vy = 68;
    const bm = 47;
    const bxL = mr + bw - W;
    const bxU = bxL - 4;
    const Ru = Math.min(R, (bm - t) / 2);
    const Rl = Math.min(R, (b - bm) / 2);
    const path =
      d`M${ew - a} ${b}L${el} ${b}L${el} ${t}L${ml} ${t}L${mc} ${vy}L${mr} ${t}L${mr} ${b}` +
      d`L${bxL - Rl} ${b}A${Rl} ${Rl} 0 0 0 ${bxL} ${b - Rl}L${bxL} ${bm + Rl}A${Rl} ${Rl} 0 0 0 ${bxL - Rl} ${bm}L${mr} ${bm}` +
      d`L${bxU - Ru} ${bm}A${Ru} ${Ru} 0 0 0 ${bxU} ${bm - Ru}L${bxU} ${t + Ru}A${Ru} ${Ru} 0 0 0 ${bxU - Ru} ${t}L${mr} ${t}` +
      d`M${ml} ${t}L${ml} ${b}M${el} 50L${ew - a - 5} 50`;
    return s("EMB", bxL + a, path);
  })();

  const LE = (() => {
    const lw = 50;
    const ew = 52;
    const ll = a;
    const ex = lw + gap + a; // E's stem stands on L's foot
    const er = lw + gap + ew - a;
    return s(
      "LE",
      lw + gap + ew,
      d`M${ll} ${t}L${ll} ${b}L${er} ${b}M${ex} ${b}L${ex} ${t}L${er} ${t}M${ex} 50L${er - 5} 50`
    );
  })();

  return { G, UN, S, EMB, LE };
}

function linkedWord(p: LogoParams): Block {
  const W = weightOf(p.weight, 6, 10.5, 16);
  const gap = gapOf(p.spacing, 6, 16, 34);
  const g = linkedPieces(W, gap, p.primary);
  // the ligatures never cross the line break, so the stacked layout keeps them all
  if (p.layout === "stacked")
    return column(
      [setLine([g.G, g.UN], gap), setLine([g.S, g.EMB, g.LE], gap)],
      22,
      "center"
    );
  return setLine([g.G, g.UN, g.S, g.EMB, g.LE], gap);
}

const LINKED: LogoConcept = {
  id: "B3",
  number: 8,
  category: "B",
  name: "Linked",
  philosophy:
    "Neighbouring letters share strokes, so nine letters are drawn as five connected pieces: an assembly of parts that fit, which is what Gunsemble lets people do.",
  hasIcon: false,
  scores: {
    recognition: 8,
    originality: 8,
    legibility: 7,
    scalability: 7,
    premium: 7,
    relevance: 9,
  },
  full: (p) => render(linkedWord(p)),
  mark: (p) => {
    const W = weightOf(p.weight, 9, 13, 18);
    const G = linkedPieces(W, 0, p.primary).G;
    return squareMark({ node: G.node, width: G.w, height: CAP }, 0.05);
  },
};

/* ------------------------------------------------------------------ */
/* B4  Aperture: circles and lines, wide tracking                      */
/* ------------------------------------------------------------------ */

function apertureAlphabet(W: number, ink: string): Record<Letter, Piece> {
  const a = W / 2;
  const b = CAP - a;
  const s = (key: string, w: number, path: string) =>
    stroked(key, w, path, ink, W);
  // S and B share two stacked circles: the lower one a little larger
  const r1 = (CAP - W) * 0.235;
  const r2 = (CAP - W) * 0.265;
  const spine = a + 2 * r1;

  const G = (() => {
    const r = 50 - a;
    const open = (-40 * Math.PI) / 180;
    const sx = 50 + r * Math.cos(open);
    const sy = 50 + r * Math.sin(open);
    return s("G", 100, d`M${sx} ${sy}A${r} ${r} 0 1 0 ${100 - a} 50L52 50`);
  })();
  const arch = 86;
  const ra = (arch - W) / 2;
  const U = s(
    "U",
    arch,
    d`M${a} 0L${a} ${b - ra}A${ra} ${ra} 0 0 0 ${arch - a} ${b - ra}L${arch - a} 0`
  );
  const N = s(
    "N",
    arch,
    d`M${a} ${CAP}L${a} ${a + ra}A${ra} ${ra} 0 0 1 ${arch - a} ${a + ra}L${arch - a} ${CAP}`
  );
  const S = (() => {
    const cx = a + r2;
    const c1y = a + r1;
    const c2y = spine + r2;
    const p1: Pt = [
      cx + r1 * Math.cos(-Math.PI / 5),
      c1y + r1 * Math.sin(-Math.PI / 5),
    ];
    const p2: Pt = [
      cx + r2 * Math.cos((4 * Math.PI) / 5),
      c2y + r2 * Math.sin((4 * Math.PI) / 5),
    ];
    return s(
      "S",
      2 * r2 + W,
      d`M${p1[0]} ${p1[1]}A${r1} ${r1} 0 1 0 ${cx} ${spine}A${r2} ${r2} 0 1 1 ${p2[0]} ${p2[1]}`
    );
  })();
  const E = s("E", 64, d`M0 ${a}L64 ${a}M0 50L64 50M0 ${b}L64 ${b}`);
  const M = (() => {
    const rm = 26;
    const y = a + rm;
    const w = 4 * rm + W;
    return s(
      "M",
      w,
      d`M${a} ${CAP}L${a} ${y}A${rm} ${rm} 0 0 1 ${a + 2 * rm} ${y}A${rm} ${rm} 0 0 1 ${a + 4 * rm} ${y}L${a + 4 * rm} ${CAP}M${a + 2 * rm} ${y}L${a + 2 * rm} ${CAP}`
    );
  })();
  const B = (() => {
    const w = 68;
    const x2 = w - a - r2;
    const x1 = x2 - 2;
    return s(
      "B",
      w,
      d`M${a} 0L${a} ${CAP}M${a} ${a}L${x1} ${a}A${r1} ${r1} 0 0 1 ${x1} ${spine}L${a} ${spine}M${a} ${spine}L${x2} ${spine}A${r2} ${r2} 0 0 1 ${x2} ${b}L${a} ${b}`
    );
  })();
  const L = s("L", 60, d`M${a} 0L${a} ${b}L60 ${b}`);
  return { G, U, N, S, E, M, B, L };
}

function apertureWord(p: LogoParams, W: number): Block {
  const gap = gapOf(p.spacing, 12, 30, 62);
  const g = apertureAlphabet(W, p.primary);
  // round sides sit closer than straight ones; the open L wants the E nearer
  const round_ = new Set(["G", "S"]);
  const kern = (x: string, y: string) =>
    (round_.has(x) ? -5 : 0) +
    (round_.has(y) ? -5 : 0) +
    (x === "L" && y === "E" ? -8 : 0);
  return wordmark(
    p,
    (ls) =>
      setLine(
        ls.map((l) => g[l]),
        gap,
        kern
      ),
    34
  );
}

const APERTURE: LogoConcept = {
  id: "B4",
  number: 9,
  category: "B",
  name: "Aperture",
  philosophy:
    "Nothing but true circles and straight lines of one width, set wide: the calm precision of an optic or a lens barrel. E is three bars, M and N are arches, U is N turned over.",
  hasIcon: false,
  scores: {
    recognition: 7,
    originality: 7,
    legibility: 7,
    scalability: 6,
    premium: 9,
    relevance: 7,
  },
  full: (p) => render(apertureWord(p, weightOf(p.weight, 5, 9, 15))),
  mark: (p) => {
    const W = weightOf(p.weight, 10, 14, 20);
    const G = apertureAlphabet(W, p.primary).G;
    return squareMark({ node: G.node, width: G.w, height: CAP }, 0.04);
  },
};

/* ------------------------------------------------------------------ */
/* B5  Beam: bold capitals, one sight line through the whole word      */
/* ------------------------------------------------------------------ */

interface BeamSpec {
  W: number;
  /** Centre of the gap. */
  yc: number;
  /** Height of the gap. */
  gh: number;
}

function beamSpec(weight: number): BeamSpec {
  const W = weightOf(weight, 15, 22, 28);
  // the gap runs along the middle, splitting every crossbar (E, B, S, the G's bar) in two
  return { W, yc: 50, gh: Math.max(4, W * 0.32) };
}

function beamAlphabet(W: number, ink: string): Record<Letter, Piece> {
  const a = W / 2;
  const t = a;
  const b = CAP - a;
  const l = a;
  const s = (key: string, w: number, path: string) =>
    stroked(key, w, path, ink, W);
  const R = 24;
  // the S and B bowls are half the height, so their radius is smaller
  const Rs = Math.min(18, (50 - a - t) / 2 - 0.5);

  const G = (() => {
    const w = 94;
    const r = w - a;
    return s(
      "G",
      w,
      d`M${w} ${t}L${l + R} ${t}A${R} ${R} 0 0 0 ${l} ${t + R}L${l} ${b - R}A${R} ${R} 0 0 0 ${l + R} ${b}L${r - R} ${b}A${R} ${R} 0 0 0 ${r} ${b - R}L${r} 50L${w * 0.5} 50`
    );
  })();
  const U = (() => {
    const w = 88;
    const r = w - a;
    return s(
      "U",
      w,
      d`M${l} 0L${l} ${b - R}A${R} ${R} 0 0 0 ${l + R} ${b}L${r - R} ${b}A${R} ${R} 0 0 0 ${r} ${b - R}L${r} 0`
    );
  })();
  const N = poly("N", 90, nOutline(90, W, W * 1.02, [0, 0], [0, 0]), ink);
  const S = (() => {
    const w = 86;
    const r = w - a;
    const m = 50;
    return s(
      "S",
      w,
      d`M${w} ${t}L${l + Rs} ${t}A${Rs} ${Rs} 0 0 0 ${l} ${t + Rs}L${l} ${m - Rs}A${Rs} ${Rs} 0 0 0 ${l + Rs} ${m}L${r - Rs} ${m}A${Rs} ${Rs} 0 0 1 ${r} ${m + Rs}L${r} ${b - Rs}A${Rs} ${Rs} 0 0 1 ${r - Rs} ${b}L0 ${b}`
    );
  })();
  const E = s("E", 72, d`M72 ${t}L${l} ${t}L${l} ${b}L72 ${b}M${l} 50L68 50`);
  const M = poly("M", 110, mOutline(110, W, W * 1.02, 84, [0, 0], [0, 0]), ink);
  const B = (() => {
    const w = 86;
    const r = w - a;
    const ru = r - 5;
    const m = 50;
    return s(
      "B",
      w,
      d`M${l} 0L${l} ${CAP}M${l} ${t}L${ru - Rs} ${t}A${Rs} ${Rs} 0 0 1 ${ru} ${t + Rs}L${ru} ${m - Rs}A${Rs} ${Rs} 0 0 1 ${ru - Rs} ${m}L${l} ${m}` +
        d`L${r - Rs} ${m}A${Rs} ${Rs} 0 0 1 ${r} ${m + Rs}L${r} ${b - Rs}A${Rs} ${Rs} 0 0 1 ${r - Rs} ${b}L${l} ${b}`
    );
  })();
  const L = s("L", 70, d`M${l} 0L${l} ${b}L70 ${b}`);
  return { G, U, N, S, E, M, B, L };
}

/** A line of B5: clipped by the gap, with the accent beam in it when `beam` gives its span. */
function beamLine(
  line: Block,
  spec: BeamSpec,
  id: string,
  beam: [number, number] | null,
  accent: string
): Block {
  const top = spec.yc - spec.gh / 2;
  const bh = spec.gh * 0.56;
  const wide = round(line.width + 20);
  return {
    width: line.width,
    height: CAP,
    node: (
      <>
        <defs>
          <clipPath id={id}>
            <rect x={-10} y={-10} width={wide} height={round(top + 10)} />
            <rect
              x={-10}
              y={round(top + spec.gh)}
              width={wide}
              height={round(CAP - top - spec.gh + 10)}
            />
          </clipPath>
        </defs>
        <g clipPath={`url(#${id})`}>{line.node}</g>
        {beam ? (
          <rect
            x={round(beam[0])}
            y={round(spec.yc - bh / 2)}
            width={round(beam[1] - beam[0])}
            height={round(bh)}
            fill={accent}
          />
        ) : null}
      </>
    ),
  };
}

function beamWord(p: LogoParams): Block {
  const spec = beamSpec(p.weight);
  const gap = gapOf(p.spacing, 4, 12, 40);
  const g = beamAlphabet(spec.W, p.primary);
  const kern = (x: string, y: string) => (x === "L" && y === "E" ? -8 : 0);
  return wordmark(
    p,
    (ls, i) => {
      const line = setLine(
        ls.map((l) => g[l]),
        gap,
        kern
      );
      // the beam starts in the G's counter, runs along the split G bar and on across the U
      const span: [number, number] | null =
        p.showIcon && i === 0
          ? [g.G.w * 0.26, g.G.w + gap + g.U.w + gap * 0.5]
          : null;
      return beamLine(
        line,
        spec,
        `${p.uid}-b5-${i}-${Math.round(gap * 10)}`,
        span,
        p.secondary
      );
    },
    26
  );
}

const BEAM: LogoConcept = {
  id: "B5",
  number: 10,
  category: "B",
  name: "Beam",
  philosophy:
    "Bold, plain capitals cut by one thin sight line at a single height, with a short accent beam running through the G and out across the word. The line is the brand's one gesture: precise alignment.",
  hasIcon: true,
  scores: {
    recognition: 9,
    originality: 7,
    legibility: 9,
    scalability: 8,
    premium: 8,
    relevance: 8,
  },
  full: (p) => render(beamWord(p)),
  mark: (p) => {
    const spec = beamSpec(Math.min(1, p.weight + 0.25));
    const G = beamAlphabet(spec.W, p.primary).G;
    const line = beamLine(
      { node: G.node, width: G.w, height: CAP },
      spec,
      `${p.uid}-b5-mark`,
      p.showIcon ? [G.w * 0.26, G.w] : null,
      p.secondary
    );
    return squareMark(line, 0.04);
  },
};

/** Category B, futuristic wordmarks: five alphabets, no symbols beside the word. */
export const CATEGORY_B: LogoConcept[] = [
  CHAMFER,
  SLIPSTREAM,
  LINKED,
  APERTURE,
  BEAM,
];
