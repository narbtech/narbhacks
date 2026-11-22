import {
  type Block,
  column,
  type Glyph,
  gapOf,
  type Letter,
  render,
  round,
  scaled,
  squareMark,
  weightOf,
} from "./kit";
import type { LogoConcept, LogoParams, LogoRender } from "./types";

/*
 * Category C, minimalist tech branding.
 *
 * Five quiet identities: one simple symbol plus one wordmark each. Every
 * wordmark has its own construction (geometric lowercase, round caps,
 * condensed faceted caps, wide light caps, square caps in two weights).
 */

/* ------------------------------------------------------------------ */
/* Shared drawing helpers for this category                            */
/* ------------------------------------------------------------------ */

type Pt = [number, number];
/** A polyline vertex with an optional corner size (radius or chamfer). */
type CP = [number, number, number?];
type Cap = "butt" | "square" | "round";

const P = (x: number, y: number) => `${round(x)} ${round(y)}`;
const rad = (deg: number) => (deg * Math.PI) / 180;
const asinD = (x: number) => (Math.asin(x) * 180) / Math.PI;

/** A glyph with side-bearing corrections: added to the gap on that side (negative for round sides). */
interface SGlyph extends Glyph {
  l: number;
  r: number;
}

/** Set glyphs on a line, outer edge to outer edge, applying each glyph's side bearings. */
function track(glyphs: SGlyph[], gap: number, height: number): Block {
  let x = 0;
  const parts = glyphs.map((g, i) => {
    if (i > 0) x += gap + glyphs[i - 1].r + g.l;
    const node = (
      // biome-ignore lint/suspicious/noArrayIndexKey: glyph order is the identity
      <g key={i} transform={`translate(${round(x)} 0)`}>
        {g.node}
      </g>
    );
    x += g.w;
    return node;
  });
  return { node: <>{parts}</>, width: x, height };
}

/** A glyph drawn as centre-line strokes of weight W; `w` is the skeleton width. */
function strokeGlyph(
  paths: { d: string; cap?: Cap }[],
  w: number,
  W: number,
  ink: string,
  join: "miter" | "round",
  l = 0,
  r = 0
): SGlyph {
  return {
    w: w + W,
    l,
    r,
    node: (
      <g transform={`translate(${round(W / 2)} ${round(W / 2)})`}>
        {paths.map((p, i) => (
          <path
            // biome-ignore lint/suspicious/noArrayIndexKey: stroke order is the identity
            key={i}
            d={p.d}
            fill="none"
            stroke={ink}
            strokeWidth={round(W)}
            strokeLinecap={p.cap ?? "square"}
            strokeLinejoin={join}
          />
        ))}
      </g>
    ),
  };
}

/**
 * A polyline whose corners are rounded (circular arcs) or chamfered (45 degree
 * cuts). Corner sizes shrink in proportion when two corners share a segment
 * that is too short for both.
 */
function corners(pts: CP[], style: "round" | "chamfer"): string {
  const n = pts.length;
  const req = pts.map((p, i) => (i === 0 || i === n - 1 ? 0 : (p[2] ?? 0)));
  const len = (i: number) =>
    Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
  const eff = req.map((r, i) =>
    r === 0
      ? 0
      : r *
        Math.min(1, len(i - 1) / (req[i - 1] + r), len(i) / (r + req[i + 1]))
  );
  let d = `M${P(pts[0][0], pts[0][1])}`;
  for (let i = 1; i < n - 1; i++) {
    const [x, y] = pts[i];
    const r = eff[i];
    if (r <= 0) {
      d += `L${P(x, y)}`;
      continue;
    }
    const [px, py] = pts[i - 1];
    const [nx, ny] = pts[i + 1];
    const l1 = Math.hypot(x - px, y - py);
    const l2 = Math.hypot(nx - x, ny - y);
    const u1: Pt = [(x - px) / l1, (y - py) / l1];
    const u2: Pt = [(nx - x) / l2, (ny - y) / l2];
    d += `L${P(x - u1[0] * r, y - u1[1] * r)}`;
    const B = P(x + u2[0] * r, y + u2[1] * r);
    if (style === "chamfer") d += `L${B}`;
    else {
      const phi = Math.acos(
        Math.max(-1, Math.min(1, -(u1[0] * u2[0] + u1[1] * u2[1])))
      );
      const radius = round(r * Math.tan(phi / 2));
      const sweep = u1[0] * u2[1] - u1[1] * u2[0] > 0 ? 1 : 0;
      d += `A${radius} ${radius} 0 0 ${sweep} ${B}`;
    }
  }
  const [lx, ly] = pts[n - 1];
  return `${d}L${P(lx, ly)}`;
}

/** The filled outline of an open polyline stroked at width 2h, with mitred joins and flat ends. */
function outline(pts: Pt[], h: number): string {
  const n = pts.length;
  const nrm = (a: Pt, b: Pt): Pt => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  };
  const left: Pt[] = [];
  const right: Pt[] = [];
  pts.forEach((p, i) => {
    let m: Pt;
    if (i === 0) m = nrm(pts[0], pts[1]);
    else if (i === n - 1) m = nrm(pts[n - 2], pts[n - 1]);
    else {
      const a = nrm(pts[i - 1], p);
      const b = nrm(p, pts[i + 1]);
      const k = 1 + a[0] * b[0] + a[1] * b[1];
      m = [(a[0] + b[0]) / k, (a[1] + b[1]) / k];
    }
    left.push([p[0] + m[0] * h, p[1] + m[1] * h]);
    right.push([p[0] - m[0] * h, p[1] - m[1] * h]);
  });
  const all = [...left, ...right.reverse()];
  return `M${all.map(([x, y]) => P(x, y)).join("L")}Z`;
}

const pts = (list: Pt[]) =>
  list.map(([x, y]) => `${round(x)},${round(y)}`).join(" ");

/**
 * N as a filled outline (outer coordinates, `wo` wide, `H` tall), with flat cuts
 * at cap height and baseline so nothing pokes past either line. `k` sets the
 * diagonal's true thickness as a multiple of the stem `s`.
 */
function nShape(
  wo: number,
  H: number,
  s: number,
  k: number,
  ink: string,
  l = 0,
  r = 0
): SGlyph {
  let t = s * k;
  for (let i = 0; i < 4; i++) t = (s * k) / Math.sin(Math.atan(H / (wo - t)));
  const yA = (H * (wo - s - t)) / (wo - t);
  const yB = (H * s) / (wo - t);
  return {
    w: wo,
    l,
    r,
    node: (
      <polygon
        fill={ink}
        points={pts([
          [0, H],
          [0, 0],
          [t, 0],
          [wo - s, yA],
          [wo - s, 0],
          [wo, 0],
          [wo, H],
          [wo - t, H],
          [s, yB],
          [s, H],
        ])}
      />
    ),
  };
}

/** M as a filled outline; the V reaches `depth` (fraction of H) down from the cap line. */
function mShape(
  wo: number,
  H: number,
  s: number,
  k: number,
  depth: number,
  ink: string,
  l = 0,
  r = 0
): SGlyph {
  const vy = H * depth;
  const half = wo / 2;
  let t = s * k;
  for (let i = 0; i < 4; i++)
    t = (s * k) / Math.sin(Math.atan(vy / (half - t)));
  const vTop = (vy * (half - t)) / half;
  const yL = (vy * s) / half;
  return {
    w: wo,
    l,
    r,
    node: (
      <polygon
        fill={ink}
        points={pts([
          [0, H],
          [0, 0],
          [t, 0],
          [half, vTop],
          [wo - t, 0],
          [wo, 0],
          [wo, H],
          [wo - s, H],
          [wo - s, yL],
          [half, vy],
          [s, yL],
          [s, H],
        ])}
      />
    ),
  };
}

const WORD: Letter[] = ["G", "U", "N", "S", "E", "M", "B", "L", "E"];

/**
 * A capital alphabet built from polylines with treated corners. C3, C4 and C5
 * each use it with a different corner treatment and proportion.
 */
interface CapSpec {
  /** Skeleton height (outer cap height is h + W). */
  h: number;
  W: number;
  ink: string;
  style: "round" | "chamfer";
  /** Corner size on bowls (G, U, S, B). */
  r: number;
  /** Skeleton widths. */
  widths: Record<Letter, number>;
  /** G: top terminal length, bar height, bar inner end, as fractions. */
  gTerm: number;
  gBar: number;
  gBarX: number;
  /** S terminal length (0 = flat terminals), middle of S, B and E (fractions of h). */
  sTerm: number;
  mid: number;
  /** How much narrower the top bowl of B is. */
  bInset: number;
  /** M's V depth (fraction of outer cap height). */
  mDepth: number;
  /** Side bearings [left, right]. */
  bear: Record<Letter, [number, number]>;
}

function capSet(c: CapSpec): Record<Letter, SGlyph> {
  const { h, W, ink, style, r } = c;
  const H = h + W;
  const w = c.widths;
  const m = h * c.mid;
  const g = (letter: Letter, paths: { d: string; cap?: Cap }[]) =>
    strokeGlyph(
      paths,
      w[letter],
      W,
      ink,
      "miter",
      c.bear[letter][0],
      c.bear[letter][1]
    );
  const one = (list: CP[]) => [{ d: corners(list, style) }];
  const gw = w.G;
  const sw = w.S;
  const bw = w.B;
  const st = c.sTerm * h;
  return {
    G: g(
      "G",
      one([
        [gw, h * c.gTerm],
        [gw, 0, r],
        [0, 0, r],
        [0, h, r],
        [gw, h, r],
        [gw, h * c.gBar],
        [gw * c.gBarX, h * c.gBar],
      ])
    ),
    U: g(
      "U",
      one([
        [0, 0],
        [0, h, r],
        [w.U, h, r],
        [w.U, 0],
      ])
    ),
    N: nShape(w.N + W, H, W, 0.92, ink, c.bear.N[0], c.bear.N[1]),
    S: g(
      "S",
      one([
        [sw, st],
        [sw, 0, st > 0 ? r : 0],
        [0, 0, r],
        [0, m, r],
        [sw, m, r],
        [sw, h, r],
        [0, h, st > 0 ? r : 0],
        [0, h - st],
      ])
    ),
    E: g("E", [
      {
        d: `M${P(w.E, 0)}L0 0L0 ${round(h)}L${P(w.E, h)}`,
      },
      { d: `M0 ${round(m)}L${P(w.E * 0.88, m)}` },
    ]),
    M: mShape(w.M + W, H, W, 0.92, c.mDepth, ink, c.bear.M[0], c.bear.M[1]),
    B: g("B", [
      {
        d: corners(
          [
            [0, h],
            [0, 0],
            [bw - c.bInset, 0, r],
            [bw - c.bInset, m, r],
            [0, m],
          ],
          style
        ),
      },
      {
        d: corners(
          [
            [0, m],
            [bw, m, r],
            [bw, h, r],
            [0, h],
          ],
          style
        ),
      },
    ]),
    L: g("L", [{ d: `M0 0L0 ${round(h)}L${P(w.L, h)}` }]),
  };
}

/**
 * Symbol and word together. Horizontal: the symbol sits left of the word,
 * centred on `mid` (the optical middle of the lettering). Stacked: the symbol
 * is centred above the word.
 */
function lockup(
  p: LogoParams,
  word: Block,
  symbol: Block,
  o: {
    size: number;
    gap: number;
    mid: number;
    stackSize: number;
    stackGap: number;
  }
): Block {
  if (!p.showIcon) return word;
  if (p.layout === "stacked") {
    const s = scaled(symbol, o.stackSize / symbol.height);
    return column([s, word], o.stackGap, "center");
  }
  const s = scaled(symbol, o.size / symbol.height);
  const symTop = o.mid - s.height / 2;
  const top = Math.min(0, symTop);
  const bottom = Math.max(word.height, symTop + s.height);
  return {
    width: s.width + o.gap + word.width,
    height: bottom - top,
    node: (
      <>
        <g transform={`translate(0 ${round(symTop - top)})`}>{s.node}</g>
        <g transform={`translate(${round(s.width + o.gap)} ${round(-top)})`}>
          {word.node}
        </g>
      </>
    ),
  };
}

/** The symbol alone, centred in a square. */
const markOf = (b: Block, pad = 0.06): LogoRender => squareMark(b, pad);

/* ------------------------------------------------------------------ */
/* C1  Core: notched ring and dot, geometric lowercase                 */
/* ------------------------------------------------------------------ */

/** A ring with one notch at the upper right and a centred dot; 100 across. */
function coreSymbol(p: LogoParams): Block {
  const T = weightOf(p.weight, 10, 14, 19);
  const rc = 50 - T / 2;
  // the notch is a little wider than the ring is thick, so it reads at 16 px
  const chord = T * 0.95 + 4;
  const half = asinD(chord / 2 / rc);
  const at = -38; // centre of the notch: the mouth of a G
  const a0 = at + half;
  const a1 = at - half + 360;
  const pt = (a: number) =>
    P(50 + rc * Math.cos(rad(a)), 50 + rc * Math.sin(rad(a)));
  return {
    width: 100,
    height: 100,
    node: (
      <>
        <path
          d={`M${pt(a0)}A${round(rc)} ${round(rc)} 0 1 1 ${pt(a1)}`}
          fill="none"
          stroke={p.primary}
          strokeWidth={round(T)}
          strokeLinecap="butt"
        />
        <circle cx={50} cy={50} r={round(11 + T * 0.18)} fill={p.secondary} />
      </>
    ),
  };
}

/**
 * Lowercase geometric monoline: x-height 60, ascender 96, descender 30 below
 * the baseline; bowls are true circles, every terminal is round.
 */
function coreWord(p: LogoParams): Block {
  const W = weightOf(p.weight, 7, 11, 16);
  const ink = p.primary;
  const gl = (d: string, w: number, l: number, r: number) =>
    strokeGlyph([{ d, cap: "round" }], w, W, ink, "round", l, r);
  const bowl = "M0 66A30 30 0 1 0 60 66A30 30 0 1 0 0 66";
  const eEnd = P(30 + 30 * Math.cos(rad(45)), 66 + 30 * Math.sin(rad(45)));
  const glyphs: Record<string, SGlyph> = {
    g: gl(`${bowl}M60 36L60 100A26 26 0 0 1 34 126L8 126`, 60, -5, 0),
    u: gl("M0 36L0 66A30 30 0 0 0 60 66M60 36L60 96", 60, 0, 0),
    n: gl("M0 96L0 36M0 66A30 30 0 0 1 60 66L60 96", 60, 0, 0),
    s: gl(
      "M48 36L15 36A15 15 0 0 0 15 66L33 66A15 15 0 0 1 33 96L0 96",
      48,
      -2,
      -2
    ),
    e: gl(`M0 66L60 66A30 30 0 1 0 ${eEnd}`, 60, -5, -4),
    m: gl(
      "M0 96L0 36M0 60A24 24 0 0 1 48 60L48 96M48 60A24 24 0 0 1 96 60L96 96",
      96,
      0,
      0
    ),
    b: gl(`M0 0L0 96${bowl}`, 60, 0, -5),
    l: gl("M0 0L0 96", 0, 0, 0),
  };
  const gap = gapOf(p.spacing, 4, 12, 30);
  return track(
    "gunsemble".split("").map((ch) => glyphs[ch]),
    gap,
    126 + W
  );
}

function coreFull(p: LogoParams): Block {
  const W = weightOf(p.weight, 7, 11, 16);
  const asc = 96 + W; // ascender top to baseline, outer
  return lockup(p, coreWord(p), coreSymbol(p), {
    size: asc * 1.04,
    gap: gapOf(p.spacing, 22, 34, 58),
    mid: asc / 2,
    stackSize: asc * 1.7,
    stackGap: gapOf(p.spacing, 24, 34, 52),
  });
}

const CORE: LogoConcept = {
  id: "C1",
  number: 11,
  category: "C",
  name: "Core Ring",
  philosophy:
    "One ring with a single notch and a dot: a G, a sight picture and the rotate handle of a 3D viewport at once. Soft lowercase keeps it approachable, like consumer software.",
  hasIcon: true,
  scores: {
    recognition: 7,
    originality: 5,
    legibility: 9,
    scalability: 9,
    premium: 8,
    relevance: 8,
  },
  full: (p) => render(coreFull(p)),
  mark: (p) => markOf(coreSymbol(p)),
};

/* ------------------------------------------------------------------ */
/* C2  Two Parts: a G assembled from two keyed pieces                  */
/* ------------------------------------------------------------------ */

/**
 * A circular G in two pieces joined by a lap joint (outer half of one piece
 * overlaps the inner half of the other), separated by an even gap. 100 across.
 */
function twoPartSymbol(p: LogoParams): Block {
  const T = weightOf(p.weight, 18, 22, 26);
  const R = 50;
  const r = R - T;
  const m = R - T / 2;
  const d = 2.7; // half the gap
  const Tb = T * 0.82; // the crossbar is a touch lighter than the ring
  const bx = 52; // inner end of the crossbar
  const term = 318; // top terminal, upper right
  const t1 = 102; // outer cut, just past the bottom
  const t2 = 150; // inner cut, lower left
  const pt = (rr: number, a: number) =>
    P(50 + rr * Math.cos(rad(a)), 50 + rr * Math.sin(rad(a)));
  const off = (rr: number) => asinD(d / rr);
  const A = (rr: number, large: number, sweep: number, to: string) =>
    `A${round(rr)} ${round(rr)} 0 ${large} ${sweep} ${to}`;

  const a1o = t1 + off(R);
  const pieceA =
    `M${pt(R, a1o)}` +
    A(R, term - a1o > 180 ? 1 : 0, 1, pt(R, term)) +
    `L${pt(r, term)}` +
    A(r, term - t2 > 180 ? 1 : 0, 0, pt(r, t2 + off(r))) +
    `L${pt(m + d, t2 + off(m + d))}` +
    A(m + d, 0, 0, pt(m + d, t1 + off(m + d))) +
    "Z";

  const barEnd = P(50 + Math.sqrt(r * r - Tb * Tb), 50 + Tb);
  const pieceB =
    `M${P(bx, 50)}L${P(100, 50)}` +
    A(R, 0, 1, pt(R, t1 - off(R))) +
    `L${pt(m - d, t1 - off(m - d))}` +
    A(m - d, 0, 1, pt(m - d, t2 - off(m - d))) +
    `L${pt(r, t2 - off(r))}` +
    A(r, 0, 0, barEnd) +
    `L${P(bx, 50 + Tb)}Z`;

  return {
    width: 100,
    height: 100,
    node: (
      <>
        <path d={pieceA} fill={p.primary} />
        <path d={pieceB} fill={p.secondary} />
      </>
    ),
  };
}

/** Medium-weight round capitals: circular bowls, flat-cut ends, normal proportions. */
function twoPartWord(p: LogoParams): Block {
  const W = weightOf(p.weight, 8, 13, 19);
  const ink = p.primary;
  const H = 100 + W;
  const gl = (
    paths: { d: string; cap?: Cap }[],
    w: number,
    l: number,
    r: number
  ) => strokeGlyph(paths, w, W, ink, "miter", l, r);
  // G: an ellipse 92 x 100 from the upper-right terminal round to the bar
  const ge = (a: number) =>
    P(46 + 46 * Math.cos(rad(a)), 50 + 50 * Math.sin(rad(a)));
  const gBar = 56;
  const gEndA = asinD((gBar - 50) / 50);
  // S: two stacked arcs, the lower bowl slightly larger
  const sTop = (a: number) =>
    P(40 + 37 * Math.cos(rad(a)), 25 + 25 * Math.sin(rad(a)));
  const sBot = (a: number) =>
    P(40 + 40 * Math.cos(rad(a)), 75 + 25 * Math.sin(rad(a)));
  const glyphs: Record<Letter, SGlyph> = {
    G: gl(
      [
        {
          d: `M${ge(-40)}A46 50 0 1 0 ${ge(gEndA)}L${P(54, gBar)}`,
          cap: "butt",
        },
      ],
      92,
      -6,
      -3
    ),
    U: gl([{ d: "M0 0L0 56A42 44 0 0 0 84 56L84 0", cap: "butt" }], 84, 0, 0),
    N: nShape(80 + W, H, W, 0.95, ink),
    S: gl(
      [
        {
          d: `M${sTop(-32)}A37 25 0 1 0 40 50A40 25 0 1 1 ${sBot(148)}`,
          cap: "butt",
        },
      ],
      80,
      -4,
      -4
    ),
    E: gl([{ d: "M70 0L0 0L0 100L70 100" }, { d: "M0 48L62 48" }], 70, 0, -3),
    M: mShape(96 + W, H, W, 0.95, 1, ink),
    B: gl(
      [
        { d: "M0 100L0 0L44 0A24 24.5 0 0 1 44 49L0 49" },
        { d: "M44 49L48 49A26 25.5 0 0 1 48 100L0 100" },
      ],
      74,
      0,
      -5
    ),
    L: gl([{ d: "M0 0L0 100L62 100" }], 62, 0, -10),
  };
  return track(
    WORD.map((l) => glyphs[l]),
    gapOf(p.spacing, 4, 13, 34),
    H
  );
}

function twoPartFull(p: LogoParams): Block {
  const H = 100 + weightOf(p.weight, 8, 13, 19);
  return lockup(p, twoPartWord(p), twoPartSymbol(p), {
    size: H * 1.32,
    gap: gapOf(p.spacing, 26, 40, 64),
    mid: H / 2,
    stackSize: H * 2,
    stackGap: gapOf(p.spacing, 26, 36, 56),
  });
}

const TWO_PARTS: LogoConcept = {
  id: "C2",
  number: 12,
  category: "C",
  name: "Two Parts",
  philosophy:
    "The G is made of exactly two pieces keyed together with a fine gap, so the mark shows assembly itself: parts that only make sense once they are fitted.",
  hasIcon: true,
  scores: {
    recognition: 8,
    originality: 7,
    legibility: 8,
    scalability: 8,
    premium: 8,
    relevance: 8,
  },
  full: (p) => render(twoPartFull(p)),
  mark: (p) => markOf(twoPartSymbol(p)),
};

/* ------------------------------------------------------------------ */
/* C3  Hex Key: a hex nut with a G-shaped slot                         */
/* ------------------------------------------------------------------ */

/** A pointed-top hexagon, 100 tall, with a hexagonal G cut clean through it. */
function hexSymbol(p: LogoParams): Block {
  const Rh = 50;
  const ap = Rh * Math.cos(rad(30)); // apothem, 43.3
  const cx = ap;
  const cy = Rh;
  const slot = weightOf(p.weight, 13.5, 11, 8.5); // heavier weight, narrower slot
  const ac = 23.5; // apothem of the slot's centre line
  const vr = ac / Math.cos(rad(30));
  const v = (k: number, rr: number): Pt => [
    cx + rr * Math.cos(rad(-90 + 60 * k)),
    cy + rr * Math.sin(rad(-90 + 60 * k)),
  ];
  const outer = `M${[0, 1, 2, 3, 4, 5].map((k) => P(...v(k, Rh))).join("L")}Z`;
  // the slot starts part-way along the upper-right face and runs anticlockwise
  const v0 = v(0, vr);
  const v1 = v(1, vr);
  const f = 0.56;
  const start: Pt = [v1[0] + (v0[0] - v1[0]) * f, v1[1] + (v0[1] - v1[1]) * f];
  const slotPath = outline(
    [
      start,
      v0,
      v(5, vr),
      v(4, vr),
      v(3, vr),
      v(2, vr),
      [cx + ac, cy],
      [cx + 1, cy],
    ],
    slot / 2
  );
  return {
    width: 2 * ap,
    height: 2 * Rh,
    node: <path d={outer + slotPath} fill={p.primary} fillRule="evenodd" />,
  };
}

/** Compact capitals: condensed, heavy-ish, curves replaced by small facets like a nut's. */
function hexWord(p: LogoParams): Block {
  const W = weightOf(p.weight, 11, 17, 24);
  const set = capSet({
    h: 100,
    W,
    ink: p.primary,
    style: "chamfer",
    r: 15,
    widths: { G: 52, U: 49, N: 50, S: 49, E: 40, M: 64, B: 49, L: 38 },
    gTerm: 0.2,
    gBar: 0.54,
    gBarX: 0.5,
    sTerm: 0.2,
    mid: 0.48,
    bInset: 4,
    mDepth: 0.78,
    bear: {
      G: [-1, 0],
      U: [0, 0],
      N: [0, 0],
      S: [-1, -1],
      E: [0, -1],
      M: [0, 0],
      B: [0, -1],
      L: [0, -6],
    },
  });
  return track(
    WORD.map((l) => set[l]),
    gapOf(p.spacing, 3, 9, 26),
    100 + W
  );
}

function hexFull(p: LogoParams): Block {
  const H = 100 + weightOf(p.weight, 11, 17, 24);
  return lockup(p, hexWord(p), hexSymbol(p), {
    size: H * 1.34,
    gap: gapOf(p.spacing, 22, 34, 58),
    mid: H / 2,
    stackSize: H * 1.9,
    stackGap: gapOf(p.spacing, 24, 34, 52),
  });
}

const HEX_KEY: LogoConcept = {
  id: "C3",
  number: 13,
  category: "C",
  name: "Hex Key",
  philosophy:
    "A hex nut seen end-on, with the G cut clean through it: the smallest part in any build, made into the brand. Condensed faceted capitals follow the nut's flats.",
  hasIcon: true,
  scores: {
    recognition: 8,
    originality: 7,
    legibility: 8,
    scalability: 8,
    premium: 7,
    relevance: 6,
  },
  full: (p) => render(hexFull(p)),
  mark: (p) => markOf(hexSymbol(p)),
};

/* ------------------------------------------------------------------ */
/* C4  Viewfinder: four corner brackets and a dot                      */
/* ------------------------------------------------------------------ */

/** A 100 square: four rounded corner brackets and a centre dot. */
function viewfinderSymbol(p: LogoParams): Block {
  const T = weightOf(p.weight, 8, 11, 15);
  const h = T / 2;
  const rc = 22; // corner radius of the centre line
  const arm = 36; // where each arm ends, measured from the outer edge
  const corner = `M${P(h, arm)}L${P(h, rc + h)}A${rc} ${rc} 0 0 1 ${P(rc + h, h)}L${P(arm, h)}`;
  return {
    width: 100,
    height: 100,
    node: (
      <>
        {[0, 90, 180, 270].map((a) => (
          <path
            key={a}
            d={corner}
            transform={a ? `rotate(${a} 50 50)` : undefined}
            fill="none"
            stroke={p.primary}
            strokeWidth={round(T)}
            strokeLinecap="butt"
          />
        ))}
        <circle
          cx={50}
          cy={50}
          r={round(weightOf(p.weight, 8.5, 10, 12))}
          fill={p.secondary}
        />
      </>
    ),
  };
}

/** Wide, light capitals with soft rounded corners, set with generous tracking. */
function viewfinderWord(p: LogoParams): Block {
  const W = weightOf(p.weight, 4, 6.5, 10);
  const set = capSet({
    h: 64,
    W,
    ink: p.primary,
    style: "round",
    r: 20,
    widths: { G: 100, U: 96, N: 94, S: 96, E: 82, M: 112, B: 92, L: 80 },
    gTerm: 0.3,
    gBar: 0.52,
    gBarX: 0.5,
    sTerm: 0.3,
    mid: 0.49,
    bInset: 6,
    mDepth: 1,
    bear: {
      G: [-3, 0],
      U: [0, 0],
      N: [0, 0],
      S: [-2, -2],
      E: [0, -2],
      M: [0, 0],
      B: [0, -3],
      L: [0, -12],
    },
  });
  return track(
    WORD.map((l) => set[l]),
    gapOf(p.spacing, 8, 20, 44),
    64 + W
  );
}

function viewfinderFull(p: LogoParams): Block {
  const H = 64 + weightOf(p.weight, 4, 6.5, 10);
  return lockup(p, viewfinderWord(p), viewfinderSymbol(p), {
    size: H * 1.62,
    gap: gapOf(p.spacing, 28, 44, 72),
    mid: H / 2,
    stackSize: H * 2.6,
    stackGap: gapOf(p.spacing, 26, 38, 60),
  });
}

const VIEWFINDER: LogoConcept = {
  id: "C4",
  number: 14,
  category: "C",
  name: "Viewfinder Frame",
  philosophy:
    "Four corner brackets frame a single dot: the view through a 3D viewport and a sight picture in one, and already the shape of an app icon. The wide, light capitals stay out of its way.",
  hasIcon: true,
  scores: {
    recognition: 7,
    originality: 5,
    legibility: 8,
    scalability: 10,
    premium: 8,
    relevance: 9,
  },
  full: (p) => render(viewfinderFull(p)),
  mark: (p) => markOf(viewfinderSymbol(p)),
};

/* ------------------------------------------------------------------ */
/* C5  Layers: three isometric planes forming an E                     */
/* ------------------------------------------------------------------ */

/**
 * Three flat plates in isometric view, stacked with even gaps. Their long
 * edges run up and to the right; the left ends line up as an implied spine and
 * the middle plate is shorter, so the stack reads as an E.
 */
function layersSymbol(p: LogoParams): Block {
  const D = weightOf(p.weight, 26, 31, 36); // plate depth
  const gap = 9;
  const s = D + gap; // vertical pitch; plates never overlap while s > D
  const L = 60;
  const Lm = 32;
  const c = Math.cos(rad(30));
  const plate = (y: number, len: number) =>
    pts([
      [0, y],
      [len * c, y - len / 2],
      [(len + D) * c, y - len / 2 + D / 2],
      [D * c, y + D / 2],
    ]);
  const y0 = L / 2;
  return {
    width: (L + D) * c,
    height: L / 2 + 2 * s + D / 2,
    node: (
      <>
        <polygon points={plate(y0 + 2 * s, L)} fill={p.primary} />
        <polygon points={plate(y0 + s, Lm)} fill={p.secondary} />
        <polygon points={plate(y0, L)} fill={p.primary} />
      </>
    ),
  };
}

/** Square capitals in two weights on one cap height: GUN heavy, SEMBLE light. */
function layersWord(p: LogoParams): Block {
  const H = 100;
  const heavy = weightOf(p.weight, 15, 22, 30);
  const light = weightOf(p.weight, 5, 8, 12);
  const spec = (W: number): CapSpec => ({
    h: H - W,
    W,
    ink: p.primary,
    style: "round",
    r: 0,
    // the heavy letters get a little more room so their counters stay open
    widths: {
      G: 64 + W * 1.2,
      U: 62 + W * 0.7,
      N: 62 + W * 0.7,
      S: 62 + W * 0.4,
      E: 54 + W * 0.2,
      M: 82,
      B: 64,
      L: 52,
    },
    gTerm: 0.16,
    gBar: 0.54,
    gBarX: 0.62,
    sTerm: 0.24,
    mid: 0.48,
    bInset: 5,
    mDepth: 0.7,
    bear: {
      G: [0, 0],
      U: [0, 0],
      N: [0, 4],
      S: [0, 0],
      E: [0, -1],
      M: [0, 0],
      B: [0, 0],
      L: [0, -8],
    },
  });
  const a = capSet(spec(heavy));
  const b = capSet(spec(light));
  const glyphs = WORD.map((l, i) => (i < 3 ? a[l] : b[l]));
  return track(glyphs, gapOf(p.spacing, 5, 12, 32), H);
}

function layersFull(p: LogoParams): Block {
  return lockup(p, layersWord(p), layersSymbol(p), {
    size: 100 * 1.42,
    gap: gapOf(p.spacing, 24, 36, 60),
    mid: 50,
    stackSize: 100 * 2,
    stackGap: gapOf(p.spacing, 24, 34, 52),
  });
}

const LAYERS: LogoConcept = {
  id: "C5",
  number: 15,
  category: "C",
  name: "Layer Stack",
  philosophy:
    "Three flat plates stacked in isometric view, the way a 3D model is built up from parts; together they form an E. The word changes weight from GUN to SEMBLE, two parts meeting.",
  hasIcon: true,
  scores: {
    recognition: 7,
    originality: 6,
    legibility: 8,
    scalability: 7,
    premium: 7,
    relevance: 9,
  },
  full: (p) => render(layersFull(p)),
  mark: (p) => markOf(layersSymbol(p)),
};

/** Category C, minimalist tech branding. */
export const CATEGORY_C: LogoConcept[] = [
  CORE,
  TWO_PARTS,
  HEX_KEY,
  VIEWFINDER,
  LAYERS,
];
