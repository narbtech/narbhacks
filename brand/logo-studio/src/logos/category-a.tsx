import type { ReactNode } from "react";
import {
  type Block,
  column,
  type Glyph,
  gapOf,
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
            <circle
              cx={50}
              cy={50}
              r={round(Math.max(5, W * 0.45))}
              fill={p.secondary}
            />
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
  defaults: { secondary: "#ff453a" },
  chosen: true,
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

/* ------------------------------------------------------------------ */
/* Shared construction helpers for A2 to A5                            */
/* ------------------------------------------------------------------ */

type Pt = [number, number];

/** How one corner of a polyline is finished: r is the length cut back along each leg. */
interface Cut {
  r: number;
  round: boolean;
}
const SQUARE: Cut = { r: 0, round: false };

const pts = (list: Pt[]) =>
  list.map(([x, y]) => `${round(x)},${round(y)}`).join(" ");

/**
 * A polyline whose interior corners are rounded (a circular arc for a right
 * angle) or cut at 45°, as `cut(i)` says for the corner at point i.
 */
function cornerPath(list: Pt[], cut: (i: number) => Cut): string {
  const last = list.length - 1;
  let d = `M${round(list[0][0])} ${round(list[0][1])}`;
  for (let i = 1; i < last; i++) {
    const [px, py] = list[i - 1];
    const [x, y] = list[i];
    const [nx, ny] = list[i + 1];
    const l1 = Math.hypot(x - px, y - py);
    const l2 = Math.hypot(nx - x, ny - y);
    const c = cut(i);
    // a leg shared with another corner can give each of them only half
    const k = Math.min(
      c.r,
      i === 1 ? l1 : l1 / 2,
      i + 1 === last ? l2 : l2 / 2
    );
    if (k < 0.01) {
      d += `L${round(x)} ${round(y)}`;
      continue;
    }
    const ax = x - ((x - px) / l1) * k;
    const ay = y - ((y - py) / l1) * k;
    const bx = x + ((nx - x) / l2) * k;
    const by = y + ((ny - y) / l2) * k;
    d += `L${round(ax)} ${round(ay)}`;
    if (c.round) {
      const turn = (x - px) * (ny - y) - (y - py) * (nx - x);
      d += `A${round(k)} ${round(k)} 0 0 ${turn > 0 ? 1 : 0} ${round(bx)} ${round(by)}`;
    } else d += `L${round(bx)} ${round(by)}`;
  }
  return `${d}L${round(list[last][0])} ${round(list[last][1])}`;
}

/** Monoline glyph: skeleton paths `ds` of width `w`, stroked at W with square ends. */
function stroked(
  ds: string[],
  w: number,
  W: number,
  ink: string,
  extra?: ReactNode
): Glyph {
  const h = W / 2;
  return {
    w: w + W,
    node: (
      <g transform={`translate(${round(h)} ${round(h)})`}>
        <path
          d={ds.join("")}
          fill="none"
          stroke={ink}
          strokeWidth={round(W)}
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
        {extra}
      </g>
    ),
  };
}

const filled = (list: Pt[], w: number, ink: string): Glyph => ({
  w,
  node: <polygon points={pts(list)} fill={ink} />,
});

/** An N in outer coordinates: stems W wide, a diagonal t wide cut flat at cap and base. */
function nShape(w: number, H: number, W: number, t: number): Pt[] {
  const yA = (H * (w - W - t)) / (w - t);
  const yB = (H * W) / (w - t);
  return [
    [0, 0],
    [t, 0],
    [w - W, yA],
    [w - W, 0],
    [w, 0],
    [w, H],
    [w - t, H],
    [W, yB],
    [W, H],
    [0, H],
  ];
}

/** An M in outer coordinates whose V reaches `depth` (fraction of H) at its lowest edge. */
function mShape(
  w: number,
  H: number,
  W: number,
  t: number,
  depth: number
): Pt[] {
  const yV2 = Math.min(H, H * depth);
  const s = yV2 / (w / 2); // slope of both edges of each diagonal band
  const yV = s * (w / 2 - t);
  const yR = s * W;
  return [
    [0, 0],
    [t, 0],
    [w / 2, yV],
    [w - t, 0],
    [w, 0],
    [w, H],
    [w - W, H],
    [w - W, yR],
    [w / 2, yV2],
    [W, yR],
    [W, H],
    [0, H],
  ];
}

/** GUNSEMBLE on one line, or GUN over SEMBLE, from an alphabet. */
function wordOf(
  a: Record<Letter, Glyph>,
  p: LogoParams,
  gap: number,
  H: number,
  lineGap: number
): Block {
  const line = (letters: Letter[]) =>
    setRow(
      letters.map((l) => a[l]),
      gap,
      H
    );
  if (p.layout === "stacked")
    return column(
      [line(["G", "U", "N"]), line(["S", "E", "M", "B", "L", "E"])],
      lineGap,
      "left"
    );
  return line(["G", "U", "N", "S", "E", "M", "B", "L", "E"]);
}

/* ------------------------------------------------------------------ */
/* A2  Trigger Guard                                                    */
/* ------------------------------------------------------------------ */

/**
 * A condensed industrial cut: square stems, every bowl corner chamfered at
 * 45°. The G alone has a rounded lower front, the curve of a trigger guard,
 * and a trigger blade hangs from its top bar into the bowl.
 * Skeleton cap height 100; glyphs are 100 + W tall.
 */
function guardAlphabet(
  W: number,
  p: LogoParams,
  detail: boolean
): Record<Letter, Glyph> {
  const ink = p.primary;
  const h = W / 2;
  const H = 100 + W;
  const ch: Cut = { r: 11, round: false };
  const s = (list: Pt[], w: number, cut: (i: number) => Cut = () => ch) =>
    stroked([cornerPath(list, cut)], w, W, ink);

  // G: the blade's position follows the weight so it never meets the bar
  const f0 = h + 9; // front edge of the blade's root, 9 clear of the stem
  const r0 = f0 + 5 + 0.3 * W; // rear edge of the root
  const barEnd = r0 + 9 + h; // the bar stops short of the blade
  const gw = round(64 + W * 0.5);
  const barY = 56;
  const tipY = barY + h + 6;
  const tipX = r0 + 2;
  const top = h - 0.5; // overlaps the top bar's inner edge by half a unit
  const blade = `M${round(f0)} ${round(top)}C${round(f0 - 6)} ${round(top + 20)} ${round(f0 - 5)} ${round(tipY - 18)} ${round(tipX)} ${round(tipY)}A3.5 3.5 0 0 0 ${round(tipX + 2)} ${round(tipY - 6)}C${round(r0 - 3)} ${round(tipY - 22)} ${round(r0 - 2)} ${round(top + 18)} ${round(r0)} ${round(top)}Z`;
  const G = stroked(
    [
      cornerPath(
        [
          [gw, 24],
          [gw, 0],
          [0, 0],
          [0, 100],
          [gw, 100],
          [gw, barY],
          [barEnd, barY],
        ],
        (i) => (i === 3 ? { r: 30, round: true } : i === 5 ? SQUARE : ch)
      ),
    ],
    gw,
    W,
    ink,
    detail ? <path d={blade} fill={p.secondary} /> : null
  );

  const t = 1.15 * W;
  return {
    G,
    U: s(
      [
        [0, 0],
        [0, 100],
        [52, 100],
        [52, 0],
      ],
      52
    ),
    N: filled(nShape(54 + W, H, W, t), 54 + W, ink),
    S: s(
      [
        [52, 22],
        [52, 0],
        [0, 0],
        [0, 47],
        [52, 47],
        [52, 100],
        [0, 100],
        [0, 78],
      ],
      52
    ),
    E: stroked(
      [
        cornerPath(
          [
            [44, 0],
            [0, 0],
            [0, 100],
            [44, 100],
          ],
          () => SQUARE
        ),
        "M0 48L37 48",
      ],
      44,
      W,
      ink
    ),
    M: filled(mShape(68 + W, H, W, t, 0.8), 68 + W, ink),
    B: s(
      [
        [0, 48],
        [46, 48],
        [46, 0],
        [0, 0],
        [0, 100],
        [52, 100],
        [52, 48],
        [36, 48],
      ],
      52,
      (i) => (i === 3 || i === 4 ? SQUARE : ch)
    ),
    L: s(
      [
        [0, 0],
        [0, 100],
        [42, 100],
      ],
      42,
      () => SQUARE
    ),
  };
}

const TRIGGER_GUARD: LogoConcept = {
  id: "A2",
  number: 2,
  category: "A",
  name: "Trigger Guard",
  philosophy:
    "A condensed, chamfered industrial cut whose G is a trigger guard with the blade inside it. The control a buyer's finger knows best becomes the first letter of the name.",
  hasIcon: true,
  scores: {
    recognition: 8,
    originality: 7,
    legibility: 8,
    scalability: 7,
    premium: 7,
    relevance: 6,
  },
  full: (p) => {
    const W = weightOf(p.weight, 11, 17, 24);
    const gap = gapOf(p.spacing, 3, 12, 30);
    return render(
      wordOf(guardAlphabet(W, p, p.showIcon), p, gap, 100 + W, W * 1.1)
    );
  },
  mark: (p) => {
    const W = weightOf(p.weight, 14, 20, 26);
    const G = guardAlphabet(W, p, true).G;
    return squareMark({ node: G.node, width: G.w, height: 100 + W }, 0.06);
  },
};

/* ------------------------------------------------------------------ */
/* A3  Loaded                                                          */
/* ------------------------------------------------------------------ */

/**
 * A low, extended monoline with tight rounded corners. Three letters are
 * parts: the U a magazine holding a staggered stack of rounds, the M a rear
 * sight with the front post standing in its notch, the foot of the L carrying
 * slide serrations. Skeleton cap height 84; glyphs are 84 + W tall.
 */
function loadedAlphabet(
  W: number,
  p: LogoParams,
  detail: boolean
): Record<Letter, Glyph> {
  const ink = p.primary;
  const h = W / 2;
  const H = 84 + W;
  const rc: Cut = { r: h + 3, round: true }; // inner corners keep a 3-unit radius
  const s = (
    list: Pt[],
    w: number,
    cut: (i: number) => Cut = () => rc,
    extra?: ReactNode
  ) => stroked([cornerPath(list, cut)], w, W, ink, extra);

  // U: rounds lying point-forward, alternately offset like a double stack
  const uw = 90;
  const rh = 10 + W * 0.1;
  const rg = 4 + W * 0.1;
  const clear = 9 + W * 0.3;
  const stagger = 6;
  const len = uw - W - 2 * clear - stagger;
  const caseLen = len * 0.6;
  const rounds: ReactNode[] = [];
  for (let i = 0; i < 3; i++) {
    const x0 = h + clear + (i % 2 === 1 ? stagger : 0);
    const y0 = 84 - h - 6 - (3 - i) * rh - (2 - i) * rg; // stacked down onto the follower
    const xb = x0 + caseLen + 1.6; // a hairline gap between case and bullet
    const bl = len - caseLen - 1.6;
    rounds.push(
      <g key={i} fill={p.secondary}>
        <rect
          x={round(x0)}
          y={round(y0)}
          width={round(caseLen)}
          height={round(rh)}
        />
        <path
          d={`M${round(xb)} ${round(y0)}C${round(xb + bl * 0.55)} ${round(y0)} ${round(xb + bl)} ${round(y0 + rh * 0.3)} ${round(xb + bl)} ${round(y0 + rh / 2)}C${round(xb + bl)} ${round(y0 + rh * 0.7)} ${round(xb + bl * 0.55)} ${round(y0 + rh)} ${round(xb)} ${round(y0 + rh)}Z`}
        />
      </g>
    );
  }

  // M: the floor of the notch sits at half height; the post stands in it
  const mw = 108 + W;
  const t = 1.2 * W;
  const yF = H * 0.5;
  const xL = mw / 2 - (12 + W * 0.3);
  const slope = yF / (xL - t);
  const xL2 = (yF + W) / slope;
  const yR = slope * W;
  const mPts: Pt[] = [
    [0, 0],
    [t, 0],
    [xL, yF],
    [mw - xL, yF],
    [mw - t, 0],
    [mw, 0],
    [mw, H],
    [mw - W, H],
    [mw - W, yR],
    [mw - xL2, yF + W],
    [xL2, yF + W],
    [W, yR],
    [W, H],
    [0, H],
  ];
  const pw = 0.7 * W + 2;
  const M: Glyph = {
    w: mw,
    node: (
      <>
        <polygon points={pts(mPts)} fill={ink} />
        {detail ? (
          <rect
            x={round(mw / 2 - pw / 2)}
            y={0}
            width={round(pw)}
            height={round(yF - 2.5 - W * 0.15)}
            fill={p.secondary}
          />
        ) : null}
      </>
    ),
  };

  // L: with the detail, the last part of the foot is drawn solid with three grooves
  const lw = 70;
  const nw = 2.5 + W * 0.22; // groove width
  const ng = nw * 1.1; // land between grooves
  const tail = nw * 1.4; // solid end after the last groove
  const lead = nw * 1.2;
  const serr = tail + 3 * nw + 2 * ng + lead;
  const footEnd = detail ? lw - serr : lw;
  let L = s(
    [
      [0, 0],
      [0, 84],
      [footEnd, 84],
    ],
    lw
  );
  if (detail) {
    const x0 = footEnd + W - 0.4; // outer coordinates, overlapping the stroke
    const x1 = lw + W;
    const yT = H - W;
    const nd = W * 0.55;
    const outline: Pt[] = [
      [x0, H],
      [x0, yT],
    ];
    for (let k = 0; k < 3; k++) {
      const nx = x0 + 0.4 + lead + k * (nw + ng);
      outline.push([nx, yT], [nx, yT + nd], [nx + nw, yT + nd], [nx + nw, yT]);
    }
    outline.push([x1, yT], [x1, H]);
    L = {
      w: L.w,
      node: (
        <>
          {L.node}
          <polygon points={pts(outline)} fill={ink} />
        </>
      ),
    };
  }

  return {
    G: s(
      [
        [94, 22],
        [94, 0],
        [0, 0],
        [0, 84],
        [94, 84],
        [94, 44],
        [52, 44],
      ],
      94,
      (i) => (i === 5 ? SQUARE : rc)
    ),
    U: s(
      [
        [0, 0],
        [0, 84],
        [uw, 84],
        [uw, 0],
      ],
      uw,
      () => rc,
      detail ? rounds : null
    ),
    N: filled(nShape(88 + W, H, W, t), 88 + W, ink),
    S: s(
      [
        [90, 16],
        [90, 0],
        [0, 0],
        [0, 40],
        [90, 40],
        [90, 84],
        [0, 84],
        [0, 68],
      ],
      90
    ),
    E: stroked(
      [
        cornerPath(
          [
            [74, 0],
            [0, 0],
            [0, 84],
            [74, 84],
          ],
          () => rc
        ),
        "M0 42L66 42",
      ],
      74,
      W,
      ink
    ),
    M,
    B: s(
      [
        [0, 40],
        [80, 40],
        [80, 0],
        [0, 0],
        [0, 84],
        [90, 84],
        [90, 40],
        [72, 40],
      ],
      90
    ),
    L,
  };
}

const LOADED: LogoConcept = {
  id: "A3",
  number: 3,
  category: "A",
  name: "Loaded",
  philosophy:
    "Three letters quietly double as parts: a loaded magazine, a rear sight with its front post, and slide serrations. It reads as a name first and as a parts list second, which is what Gunsemble lets a buyer explore.",
  hasIcon: true,
  scores: {
    recognition: 7,
    originality: 8,
    legibility: 7,
    scalability: 5,
    premium: 6,
    relevance: 7,
  },
  full: (p) => {
    const W = weightOf(p.weight, 9, 14, 21);
    const gap = gapOf(p.spacing, 4, 13, 34);
    return render(
      wordOf(loadedAlphabet(W, p, p.showIcon), p, gap, 84 + W, W * 1.4)
    );
  },
  mark: (p) => {
    const W = weightOf(p.weight, 13, 18, 24);
    const U = loadedAlphabet(W, p, true).U;
    return squareMark({ node: U.node, width: U.w, height: 84 + W }, 0.06);
  },
};

/* ------------------------------------------------------------------ */
/* A4  Bore Line                                                        */
/* ------------------------------------------------------------------ */

/**
 * Pieces for horizontally stressed letters (bars T thick, stems V thin),
 * collected into one path. Every piece is wound clockwise, so pieces that
 * touch or overlap fill solidly with no hairline seams between them.
 */
function stressKit(T: number, V: number, ink: string) {
  const d: string[] = [];
  const extra: ReactNode[] = [];
  const rect = (x: number, y: number, w: number, hh: number, fill = ink) => {
    if (w <= 0 || hh <= 0) return;
    if (fill !== ink) {
      extra.push(
        <rect
          key={extra.length}
          x={round(x)}
          y={round(y)}
          width={round(w)}
          height={round(hh)}
          fill={fill}
        />
      );
      return;
    }
    d.push(`M${round(x)} ${round(y)}h${round(w)}v${round(hh)}h${round(-w)}Z`);
  };
  /**
   * A rounded corner of radius R at the box corner (x, y); sx, sy say which
   * way the box extends from it. The inner curve is an ellipse, so the stroke
   * swells from V on the stem to T on the bar.
   */
  const corner = (x: number, y: number, sx: 1 | -1, sy: 1 | -1, R: number) => {
    const ix = R - V;
    const iy = R - T;
    const q = (u: number, v: number) =>
      `${round(x + sx * u)} ${round(y + sy * v)}`;
    const curved = ix > 0.5 && iy > 0.5;
    if (sx * sy > 0) {
      const inner = curved
        ? `A${round(ix)} ${round(iy)} 0 0 0 ${q(V, R)}`
        : `L${q(V, T)}L${q(V, R)}`;
      d.push(
        `M${q(0, R)}A${round(R)} ${round(R)} 0 0 1 ${q(R, 0)}L${q(R, T)}${inner}Z`
      );
    } else {
      // mirrored once: walk the same outline backwards to keep it clockwise
      const inner = curved
        ? `A${round(ix)} ${round(iy)} 0 0 0 ${q(R, T)}`
        : `L${q(V, T)}L${q(R, T)}`;
      d.push(
        `M${q(V, R)}${inner}L${q(R, 0)}A${round(R)} ${round(R)} 0 0 1 ${q(0, R)}Z`
      );
    }
  };
  const poly = (list: Pt[]) =>
    d.push(`M${list.map(([x, y]) => `${round(x)} ${round(y)}`).join("L")}Z`);
  const node = () => (
    <>
      <path d={d.join("")} fill={ink} />
      {extra}
    </>
  );
  return { rect, corner, poly, node };
}

/** The muzzle device: three blocks with two ports between them, ending at xEnd. */
function muzzle(
  rect: (x: number, y: number, w: number, h: number, fill?: string) => void,
  xEnd: number,
  yMid: number,
  T: number,
  fill: string
) {
  const hh = T + 8;
  const widths = [9, 6, 6];
  const port = 3;
  let x = xEnd - (widths[0] + widths[1] + widths[2] + 2 * port);
  for (const w of widths) {
    rect(x, yMid - hh / 2, w, hh, fill);
    x += w + port;
  }
  return xEnd - (widths[0] + widths[1] + widths[2] + 2 * port);
}

const BORE_H = 88;
const LEAN = 9; // degrees of forward lean

/**
 * Reverse-contrast letters, thick bars and thin stems, set with a forward
 * lean; N and M are drawn as their unicase forms so every letter carries a
 * heavy horizontal. The middle bar of the last E runs on as the barrel.
 */
function boreAlphabet(
  T: number,
  p: LogoParams,
  barrel: boolean
): { a: Record<Letter, Glyph>; lastE: Glyph } {
  const H = BORE_H;
  const V = 0.42 * T + 2.5;
  const R = T + 6;
  const m = (H - T) / 2 - 1; // top of the middle bar, a hair above centre
  const Rs = Math.min(R, (m + T) / 2 - 0.5, (H - m) / 2 - 0.5);
  const glyph = (
    w: number,
    draw: (k: ReturnType<typeof stressKit>) => void
  ): Glyph => {
    const k = stressKit(T, V, p.primary);
    draw(k);
    return { w, node: k.node() };
  };

  const G = glyph(84, ({ rect, corner }) => {
    const w = 84;
    const gy = H * 0.47;
    corner(0, 0, 1, 1, R);
    corner(0, H, 1, -1, R);
    corner(w, H, -1, -1, R);
    rect(R, 0, w - R, T);
    rect(0, R, V, H - 2 * R);
    rect(R, H - T, w - 2 * R, T);
    rect(w - V, gy, V, H - R - gy);
    rect(w * 0.52, gy, w * 0.48, T);
  });
  const U = glyph(80, ({ rect, corner }) => {
    const w = 80;
    rect(0, 0, V, H - R);
    rect(w - V, 0, V, H - R);
    rect(R, H - T, w - 2 * R, T);
    corner(0, H, 1, -1, R);
    corner(w, H, -1, -1, R);
  });
  const N = glyph(78, ({ rect, corner }) => {
    const w = 78;
    rect(0, 0, V, H);
    rect(0, 0, w - R, T);
    corner(w, 0, -1, 1, R);
    rect(w - V, R, V, H - R);
  });
  const S = glyph(80, ({ rect, corner }) => {
    const w = 80;
    rect(Rs, 0, w - Rs, T);
    corner(0, 0, 1, 1, Rs);
    rect(0, Rs, V, m + T - 2 * Rs);
    corner(0, m + T, 1, -1, Rs);
    rect(Rs, m, w - 2 * Rs, T);
    corner(w, m, -1, 1, Rs);
    rect(w - V, m + Rs, V, H - m - 2 * Rs);
    corner(w, H, -1, -1, Rs);
    rect(0, H - T, w - Rs, T);
  });
  const e = (withBarrel: boolean) =>
    glyph(66, ({ rect, poly }) => {
      const w = 66;
      rect(0, 0, V, H);
      rect(0, 0, w, T);
      rect(0, H - T, w, T);
      if (!withBarrel) {
        rect(0, m, w * 0.86, T);
        return;
      }
      // barrel, front sight (sloped toward the shooter), muzzle device
      const xEnd = w + 92;
      const dev = muzzle(rect, xEnd, m + T / 2, T, p.secondary);
      rect(0, m, dev + 0.5, T);
      const fb = 12;
      const fh = 9 + T * 0.25;
      const xs = dev - 10 - fb;
      poly([
        [xs, m + 0.5],
        [xs + fb * 0.45, m - fh],
        [xs + fb, m - fh],
        [xs + fb, m + 0.5],
      ]);
    });
  const M = glyph(104, ({ rect, corner }) => {
    const w = 104;
    rect(0, 0, V, H);
    rect(0, 0, w - R, T);
    corner(w, 0, -1, 1, R);
    rect(w - V, R, V, H - R);
    rect(w / 2 - V / 2, 0, V, H);
  });
  const B = glyph(80, ({ rect, corner }) => {
    const w = 80;
    const wu = w - 6;
    rect(0, 0, V, H);
    rect(0, 0, wu - Rs, T);
    corner(wu, 0, -1, 1, Rs);
    rect(wu - V, Rs, V, m + T - 2 * Rs);
    corner(wu, m + T, -1, -1, Rs);
    rect(0, m, wu - Rs, T);
    corner(w, m, -1, 1, Rs);
    rect(w - V, m + Rs, V, H - m - 2 * Rs);
    corner(w, H, -1, -1, Rs);
    rect(0, H - T, w - Rs, T);
  });
  const L = glyph(62, ({ rect }) => {
    rect(0, 0, V, H);
    rect(0, H - T, 62, T);
  });
  // only the last E carries the barrel; its advance stays the letter's width
  const E = e(false);
  return { a: { G, U, N, S, E, M, B, L }, lastE: barrel ? e(true) : E };
}

/** Lean a block forward: the top moves right, the base stays put. */
function lean(b: Block): Block {
  const k = Math.tan((LEAN * Math.PI) / 180);
  return {
    node: (
      <g transform={`translate(${round(k * b.height)} 0) skewX(${-LEAN})`}>
        {b.node}
      </g>
    ),
    width: b.width + k * b.height,
    height: b.height,
  };
}

function boreWord(p: LogoParams): Block {
  const T = weightOf(p.weight, 9, 15, 21);
  const gap = gapOf(p.spacing, 4, 12, 32);
  const { a, lastE } = boreAlphabet(T, p, p.showIcon);
  // the barrel runs past the letter, so the row must measure it
  const barrelE: Glyph = {
    w: p.showIcon ? 66 + 92 : lastE.w,
    node: lastE.node,
  };
  const line = (gs: Glyph[]) => setRow(gs, gap, BORE_H);
  const block =
    p.layout === "stacked"
      ? column(
          [line([a.G, a.U, a.N]), line([a.S, a.E, a.M, a.B, a.L, barrelE])],
          T * 1.6,
          "left"
        )
      : line([a.G, a.U, a.N, a.S, a.E, a.M, a.B, a.L, barrelE]);
  return lean(block);
}

const BORE_LINE: LogoConcept = {
  id: "A4",
  number: 4,
  category: "A",
  name: "Bore Line",
  philosophy:
    "Heavy horizontals and a forward lean carry the eye along the word until the last E's middle bar runs on as a barrel, with a front sight and a ported muzzle device. The whole name points ahead, the way the product moves a buyer from browsing to building.",
  hasIcon: true,
  scores: {
    recognition: 8,
    originality: 8,
    legibility: 8,
    scalability: 6,
    premium: 8,
    relevance: 7,
  },
  full: (p) => render(boreWord(p)),
  mark: (p) => {
    // the G whose bar runs out through a muzzle device
    const T = weightOf(p.weight, 13, 18, 23);
    const V = 0.42 * T + 2.5;
    const R = T + 6;
    const H = BORE_H;
    const w = 84;
    const gy = H * 0.47;
    const k = stressKit(T, V, p.primary);
    k.corner(0, 0, 1, 1, R);
    k.corner(0, H, 1, -1, R);
    k.corner(w, H, -1, -1, R);
    k.rect(R, 0, w - R, T);
    k.rect(0, R, V, H - 2 * R);
    k.rect(R, H - T, w - 2 * R, T);
    k.rect(w - V, gy, V, H - R - gy);
    const dev = muzzle(k.rect, w + 24, gy + T / 2, T, p.secondary);
    k.rect(w * 0.52, gy, dev - w * 0.52 + 0.5, T);
    return squareMark(lean({ node: k.node(), width: w + 24, height: H }), 0.04);
  },
};

/* ------------------------------------------------------------------ */
/* A5  Rail System                                                      */
/* ------------------------------------------------------------------ */

/**
 * Square-cornered block letters built on the pitch P of an accessory rail:
 * every letter is two pitches wide (the M three) with its outer stems over
 * slot centres, and a narrow clamping foot drops from each into a slot. The
 * E's arms end in the same chamfer as the rail's teeth. Skeleton cap 100.
 */
interface RailLetter {
  glyph: Glyph;
  span: number; // pitches from the first stem centre to the last
}

function railAlphabet(
  W: number,
  P: number,
  ink: string,
  cc: number
): Record<Letter, RailLetter> {
  const H = 100 + W;
  const s = (list: Pt[], span: number): RailLetter => ({
    glyph: stroked([cornerPath(list, () => SQUARE)], span * P, W, ink),
    span,
  });
  const w2 = 2 * P;
  // an E arm of thickness W from x 0 to xe (outer coordinates), its end chamfered
  const arm = (y: number, xe: number): Pt[] => [
    [0, y],
    [xe - cc, y],
    [xe, y + cc],
    [xe, y + W - cc],
    [xe - cc, y + W],
    [0, y + W],
  ];
  const E: RailLetter = {
    span: 2,
    glyph: {
      w: w2 + W,
      node: (
        <g fill={ink}>
          <rect x={0} y={0} width={round(W + 0.5)} height={round(H)} />
          <polygon points={pts(arm(0, w2 + W))} />
          <polygon points={pts(arm(48, w2 + W - 6))} />
          <polygon points={pts(arm(H - W, w2 + W))} />
        </g>
      ),
    },
  };
  return {
    G: s(
      [
        [w2, 24],
        [w2, 0],
        [0, 0],
        [0, 100],
        [w2, 100],
        [w2, 52],
        [P + 4, 52],
      ],
      2
    ),
    U: s(
      [
        [0, 0],
        [0, 100],
        [w2, 100],
        [w2, 0],
      ],
      2
    ),
    N: { glyph: filled(nShape(w2 + W, H, W, 1.2 * W), w2 + W, ink), span: 2 },
    S: s(
      [
        [w2, 20],
        [w2, 0],
        [0, 0],
        [0, 48],
        [w2, 48],
        [w2, 100],
        [0, 100],
        [0, 80],
      ],
      2
    ),
    E,
    M: {
      glyph: filled(mShape(3 * P + W, H, W, 1.2 * W, 0.72), 3 * P + W, ink),
      span: 3,
    },
    B: s(
      [
        [0, 48],
        [w2 - 10, 48],
        [w2 - 10, 0],
        [0, 0],
        [0, 100],
        [w2, 100],
        [w2, 48],
        [w2 - 18, 48],
      ],
      2
    ),
    L: s(
      [
        [0, 0],
        [0, 100],
        [w2, 100],
      ],
      2
    ),
  };
}

/** One line of letters, on its rail when `rail` is set. */
function railLine(
  letters: Letter[],
  p: LogoParams,
  rail: boolean,
  W: number,
  P: number
): Block {
  const H = 100 + W;
  const h = W / 2;
  const th = 5 + W * 0.3; // tooth height
  const rb = 8 + W * 0.45; // rail body height
  const cc = th * 0.35; // the chamfer shared by teeth and E arms
  const a = railAlphabet(W, P, p.primary, cc);
  const fw = Math.min(0.62 * W, P * 0.5 - 4); // clamping foot width
  const parts: ReactNode[] = [];
  const feet: number[] = [];
  let slot = 0;
  letters.forEach((l, i) => {
    const { glyph, span } = a[l];
    parts.push(
      // biome-ignore lint/suspicious/noArrayIndexKey: letter order is the identity
      <g key={i} transform={`translate(${round(slot * P - h)} 0)`}>
        {glyph.node}
      </g>
    );
    feet.push(slot, slot + span);
    slot += span + 1;
  });
  const last = slot - 1; // slot of the last stem
  if (!rail)
    return {
      node: <g transform={`translate(${round(h)} 0)`}>{parts}</g>,
      width: last * P + W,
      height: H,
    };

  const tw = P - (fw + 5); // teeth are wide and flat; a slot just takes a foot
  const xa = -0.5 * P - tw / 2;
  const xb = (last + 0.5) * P + tw / 2;
  const bc = rb * 0.45;
  const railParts: ReactNode[] = [
    <polygon
      key="body"
      points={pts([
        [xa, H + th],
        [xb, H + th],
        [xb, H + th + rb - bc],
        [xb - bc, H + th + rb],
        [xa + bc, H + th + rb],
        [xa, H + th + rb - bc],
      ])}
    />,
  ];
  for (let k = -1; k <= last; k++) {
    const x0 = (k + 0.5) * P - tw / 2;
    const x1 = x0 + tw;
    railParts.push(
      <polygon
        key={k}
        points={pts([
          [x0, H + th + 0.5],
          [x0, H + cc],
          [x0 + cc, H],
          [x1 - cc, H],
          [x1, H + cc],
          [x1, H + th + 0.5],
        ])}
      />
    );
  }
  const fd = th - 1.5;
  return {
    node: (
      <g transform={`translate(${round(-xa)} 0)`}>
        <g fill={p.secondary}>{railParts}</g>
        <g fill={p.primary}>
          {feet.map((k, i) => (
            <rect
              // biome-ignore lint/suspicious/noArrayIndexKey: foot order is the identity
              key={i}
              x={round(k * P - fw / 2)}
              y={round(H - 0.5)}
              width={round(fw)}
              height={round(fd + 0.5)}
            />
          ))}
        </g>
        {parts}
      </g>
    ),
    width: xb - xa,
    height: H + th + rb,
  };
}

const RAIL_SYSTEM: LogoConcept = {
  id: "A5",
  number: 5,
  category: "A",
  name: "Rail System",
  philosophy:
    "The word is mounted on an accessory rail: each letter is built to the rail's pitch and keyed into its slots, and the E's arms share the teeth's profile. Mounting and swapping attachments is exactly what Gunsemble lets a buyer try.",
  hasIcon: true,
  scores: {
    recognition: 7,
    originality: 8,
    legibility: 8,
    scalability: 6,
    premium: 7,
    relevance: 9,
  },
  full: (p) => {
    const W = weightOf(p.weight, 10, 16, 24);
    // spacing sets the rail pitch, so letters and gaps step together and
    // every foot still lands in a slot
    const P = gapOf(p.spacing, 33, 38, 48);
    if (p.layout === "stacked")
      return render(
        column(
          [
            railLine(["G", "U", "N"], p, p.showIcon, W, P),
            railLine(["S", "E", "M", "B", "L", "E"], p, p.showIcon, W, P),
          ],
          W * 1.3,
          "left"
        )
      );
    return render(
      railLine(
        ["G", "U", "N", "S", "E", "M", "B", "L", "E"],
        p,
        p.showIcon,
        W,
        P
      )
    );
  },
  mark: (p) => {
    const W = weightOf(p.weight, 16, 22, 28);
    return squareMark(railLine(["G"], p, true, W, 40), 0.04);
  },
};

/** Category A, illustrative typography. */
export const CATEGORY_A: LogoConcept[] = [
  RED_DOT,
  TRIGGER_GUARD,
  LOADED,
  BORE_LINE,
  RAIL_SYSTEM,
];
