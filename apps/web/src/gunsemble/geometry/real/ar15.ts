/**
 * AR-15 furniture and receivers rebuilt as smooth, filleted solids: grips,
 * stocks, magazines, the forged lower, the upper and the angled fore grip.
 * Each keeps the original part's outline, anchor points and size.
 */
import {
  AR,
  MAG_LEN,
  type MagStyle,
  type MagTint,
  STOCKS,
  type StockStyle,
} from "../ar15";
import {
  arc,
  box,
  circle,
  cut,
  cylX,
  cylY,
  cylZ,
  extrudeXY,
  extrudeXZ,
  extrudeZY,
  Kit,
  latheX,
  loft,
  type MatKey,
  merge,
  type PartGeo,
  type Pt,
  picatinny,
  poly,
  rbox,
  rect,
  rotY,
  rotZ,
  type THREE,
  tr,
  tubeX,
  type Vec3,
  withHoles,
} from "../kit";
import { outline, part, sm } from "./core";
import * as S from "./sdf";

type P3 = Pt | [number, number, number];

/* ------------------------------------------------------------------ */
/* pistol grips                                                        */
/* ------------------------------------------------------------------ */

/**
 * Pistol grips (every style keeps its side profile): an oval section, fully
 * rounded at the front and back straps, a palm swell, raised textured side
 * panels and the steel grip screw underneath. Arguments as `shapeGrip`.
 */
export function realGrip(
  pts: P3[],
  r: number,
  half: number,
  rake: number,
  mat: MatKey,
  panel: MatKey | null
): PartGeo {
  const xs = pts.map((m) => m[0]);
  const ys = pts.map((m) => m[1]);
  const front = Math.max(...xs);
  const back = Math.min(...xs);
  const bottom = Math.min(...ys);
  const S2 = outline(
    pts.map((p) => (p[1] > 4 && p[0] < -12 ? [p[0], p[1], Math.max(r, 7)] : p)),
    r,
    0.3
  );
  const wf = (x: number, y: number) => {
    const toBack = sm((front - x) / (front - back));
    const w =
      half *
      (0.7 + 0.3 * toBack) *
      (1 - 0.07 * sm((-40 - y) / Math.max(1, -40 - bottom)));
    const swell =
      Math.exp(-((y + 50) * (y + 50)) / 900) *
      sm(((front - x) / (front - back)) * 1.6 - 0.3);
    return w * (1 + 0.05 * swell);
  };
  const rf = (x: number, y: number) => Math.min(wf(x, y) * 0.86, 10.5);
  const body = S.extrude(S2, wf, rf);
  const xf = (g: THREE.BufferGeometry) => tr(rotZ(g, -rake), -140, -58.5, 0);
  const P = part().sdf(mat, body, 0.8, null, xf);
  if (panel) {
    const m = (bottom + 14) / -82;
    const pp = [
      [12.5, -12],
      [14, -40],
      [12.5, -82],
      [-15.5, -84],
      [-18.5, -48],
      [-17, -14],
    ].map((p) => [p[0], p[1] < -12 ? -12 + (p[1] + 12) * m : p[1]]);
    const PS = outline(pp, 4, 0.3);
    const pb = PS.b;
    const wmax = half * 1.08;
    const pad = (side: number): S.Sdf => ({
      f: (x, y, z) => {
        const zz = z * side;
        const w = wf(x, y);
        const d = body.f(x, y, zz) - 0.45;
        const p = PS.d(x, y);
        const fl = w - 3.6 - zz;
        return S.smax(S.smax(d, p, 0.35), fl, 0.2);
      },
      b:
        side > 0
          ? [pb[0], pb[1], half * 0.45, pb[2], pb[3], wmax + 1]
          : [pb[0], pb[1], -wmax - 1, pb[2], pb[3], -half * 0.45],
    });
    P.sdf(panel, pad(1), 0.55, null, xf).sdf(panel, pad(-1), 0.55, null, xf);
  }
  P.kit(
    "steel",
    tr(rotZ(cylY(4, bottom - 1, bottom + 3, -2, 0, 10), -rake), -140, -58.5, 0)
  );
  return P.out();
}

/* ------------------------------------------------------------------ */
/* stocks                                                              */
/* ------------------------------------------------------------------ */

interface StockShape {
  outline: P3[];
  windows: Pt[][];
  half: number;
  butt: number;
  toe: number;
  latch?: [number, number, number, number];
  tubes?: [number, number, number, number];
  riser?: boolean;
  /** CTR: side slots through the housing. */
  slots?: boolean;
  /** CTR: friction-lock lever and the angled latch. */
  lever?: boolean;
  /** One full-width body, no skeleton. */
  solid?: boolean;
  /** Largest edge radius. */
  round?: number;
}

/**
 * Housing round the buffer tube at full width, slender I-beam struts in the
 * lower frame (a rim round every edge, a thinner web between), side slots,
 * a ribbed rubber butt pad and moulded levers.
 */
const AR_STOCKS: Partial<Record<StockStyle, StockShape>> = {
  m4: {
    outline: [
      [-250, 19.5],
      [-394, 19.5],
      [-400, 13],
      [-400, -92],
      [-392, -100],
      [-374, -98],
      [-292, -34],
      [-250, -27],
    ],
    windows: [
      [
        [-312, -30],
        [-388, -30],
        [-388, -86],
        [-372, -84],
      ],
    ],
    half: 17.5,
    butt: -400,
    toe: -100,
    latch: [-300, -256, -40, -26],
  },
  ctr: {
    outline: [
      [-246, 19.5],
      [-392, 19.5],
      [-400, 12],
      [-400, -88],
      [-394, -98],
      [-380, -98],
      [-300, -37],
      [-270, -42],
      [-258, -52],
      [-246, -40],
    ],
    windows: [
      [
        [-318, -30],
        [-388, -30],
        [-388, -84],
        [-376, -82],
      ],
    ],
    half: 17.5,
    butt: -400,
    toe: -98,
    slots: true,
    lever: true,
  },
  sopmod: {
    outline: [
      [-250, 20.5],
      [-394, 20.5],
      [-402, 12],
      [-402, -90],
      [-394, -99],
      [-372, -99],
      [-318, -46],
      [-250, -30],
    ],
    windows: [
      [
        [-380, -42],
        [-389, -42],
        [-389, -80],
        [-380, -80],
      ],
    ],
    half: 20.5,
    butt: -402,
    toe: -99,
    latch: [-306, -258, -44, -28],
  },
};

function stockBody(st: StockShape): S.Sdf {
  const wins = st.windows || [];
  const half = st.half;
  const loops = [
    S.fillet(
      st.outline.map((p: number[]) => [p[0], p[1], p.length > 2 ? p[2] : 5])
    ),
  ];
  for (const w of wins) loops.push(S.fillet(w.map((p) => [p[0], p[1], 4])));
  const S2 = S.shape(loops, 0.35);
  let yH = -1e9;
  let xB = 1e9;
  for (const w of wins)
    for (const p of w) {
      yH = Math.max(yH, p[1]);
      xB = Math.min(xB, p[0]);
    }
  const taper = (y: number) => 1 - 0.2 * sm((-22 - y) / 72);
  const rimW = Math.min(half * 0.47, 8.5);
  const webW = rimW * 0.62;
  const zoneF = (x: number, y: number) => {
    if (!wins.length || st.solid) return 1;
    return Math.max(sm((y - (yH - 4)) / 7), sm((xB + 3 - x) / 7));
  };
  const wf = (x: number, y: number) => {
    const full = half * taper(y);
    const zn = zoneF(x, y);
    if (zn >= 1) return full;
    const d = S2.d(x, y);
    const rim = 1 - sm((-d - 1.8) / 3.2);
    const wF = webW + (rimW - webW) * rim;
    return wF + (full - wF) * zn;
  };
  const rmax = st.round || 6.2;
  const rf = (x: number, y: number) => {
    const w = wf(x, y);
    return Math.min(w * 0.72, 2.6 + (rmax - 2.6) * zoneF(x, y));
  };
  const body = S.extrude(S2, wf, rf);
  let xf0 = -1e9;
  for (const p of st.outline) xf0 = Math.max(xf0, p[0]);
  const cuts = [S.cyl("x", xf0 - 9, xf0 + 2, 0, 0, 15.6, 0)];
  if (st.slots) {
    for (const sd of [1, -1]) {
      const z0 = sd > 0 ? half - 2.3 : -half - 6;
      const z1 = sd > 0 ? half + 6 : -half + 2.3;
      cuts.push(
        S.box(-298, -268, 2.5, 9, z0, z1, 2.6),
        S.box(-374, -343, -15, -8.5, z0, z1, 2.6),
        S.box(-387, -381, -15.5, -9.5, z0, z1, 1.2)
      );
    }
  }
  return S.sub(body, 0.8, ...cuts);
}

/** Rubber pad spanning x from (butt + 1 - thick) to (butt + 1), with a ribbed rear face. */
function buttPad(
  butt: number,
  toe: number,
  half: number,
  thick = 10,
  top = 15
): S.Sdf {
  const hw = half - 1.5;
  const x0 = butt + 1 - thick;
  const x1 = butt + 1;
  const pad = S.box(x0, x1, toe + 1, top, -hw, hw, 3.5);
  return {
    f: (x, y, z) => {
      const t = 1 - 0.22 * sm((-22 - y) / 72);
      let d = pad.f(x, y, z / t);
      if (x < x0 + 3) {
        const k = sm((x0 + 3 - x) / 2);
        d -= k * 0.32 * Math.cos((y * Math.PI * 2) / 2.8);
      }
      return d;
    },
    b: [x0 - 1, toe, -half, x1 + 1, top + 1, half],
  };
}

export function realStock(style: StockStyle): PartGeo | null {
  if (style === "a2") {
    // fixed rifle stock: one full-width hollow-moulded body with big radii and
    // a hinged trap door in the butt plate
    const a2: StockShape = {
      outline: [
        [-217, 17],
        [-446, 17],
        [-452, 11],
        [-452, -104],
        [-444, -110],
        [-428, -108],
        [-330, -58],
        [-217, -30],
      ],
      windows: [],
      half: 19,
      butt: -452,
      toe: -110,
      solid: true,
      round: 9,
    };
    return part()
      .sdf("furniture", stockBody(a2), 1.1, { lip: 1.4 })
      .sdf("furniture", S.box(-460, -450, -108, 16, -17.5, 17.5, 3.5), 0.8)
      .kit("furniture", rbox(-461.5, -459, -82, -12, -10, 10, 1.5))
      .kit(
        "steel",
        cylX(4, -462, -458, -30, 0, 12),
        tubeX(5.4, 3.8, -424, -416, -104, 0, 16)
      )
      .out();
  }
  if (style === "prs") {
    // skeleton body, a raised cheek piece and the adjustment knobs each side
    const pr: StockShape = {
      outline: [
        [-224, 20],
        [-272, 20],
        [-280, 15, 2],
        [-386, 15, 2],
        [-392, 8],
        [-392, -84],
        [-384, -96],
        [-330, -96],
        [-300, -58],
        [-262, -34],
        [-224, -30],
      ],
      windows: [
        [
          [-318, -34],
          [-372, -34],
          [-372, -78],
          [-338, -78],
        ],
      ],
      half: 18.5,
      butt: -392,
      toe: -96,
    };
    return part()
      .sdf("furniture", stockBody(pr), 1.05, { lip: 1.6 })
      .sdf(
        "furniture",
        S.extrude(
          outline(
            [
              [-284, 14],
              [-284, 27],
              [-292, 32],
              [-372, 32],
              [-380, 27],
              [-380, 14],
            ],
            4
          ),
          16,
          5
        ),
        0.8
      )
      .sdf("rubber", buttPad(-399, -96, 18.5, 16, 12), 0.75, { lip: 1.3 })
      .kit(
        "steel",
        cylX(4, -400, -390, -20, 0, 12),
        cylX(4, -400, -390, -70, 0, 12),
        cylZ(9, -21.5, 21.5, -306, 3, 20),
        cylZ(9, -21.5, 21.5, -352, 3, 20)
      )
      .out();
  }
  const own = AR_STOCKS[style];
  const cfg = own ? null : STOCKS[style as keyof typeof STOCKS];
  const st: StockShape | null =
    own ??
    (cfg
      ? {
          outline: cfg.outline,
          windows: cfg.windows,
          half: cfg.half,
          butt: cfg.butt,
          toe: cfg.toe,
          latch: cfg.latch,
          tubes: cfg.tubes,
          riser: cfg.riser,
        }
      : null);
  if (!st) return null;
  const P = part().sdf("furniture", stockBody(st), 1.05, { lip: 1.6 });
  P.sdf("rubber", buttPad(st.butt, st.toe, st.half), 0.75, { lip: 1.3 });
  if (st.lever) {
    // CTR: friction-lock lever under the front of the housing, and the angled
    // adjustment latch with grip ridges
    const fl = S.box(-290, -262, -51, -38.5, -8, 8, 3);
    const lat = S.blend(
      2,
      S.capsule(-306, -33.5, 0, -347, -44, 0, 3.6, 3.0),
      S.capsule(-306, -33.5, 0, -312, -31, 0, 4.2, 4.2)
    );
    const latF: S.Sdf = {
      f: (x, y, z) => {
        const d = lat.f(x, y, 0);
        const q = Math.abs(z) - 6.2;
        const ins = Math.min(Math.max(d, q), 0);
        const ox = Math.max(d, 0);
        const oz = Math.max(q, 0);
        const dd = Math.sqrt(ox * ox + oz * oz) + ins;
        const u = (x + 318) / 3.2;
        return (
          dd -
          (x < -322 && x > -345
            ? 0.35 * Math.max(0, Math.cos(u * Math.PI * 2))
            : 0)
        );
      },
      b: [-352, -50, -7, -300, -26, 7],
    };
    P.sdf("furniture", S.union(fl, latF), 0.45, { lip: 1.3 });
    P.kit(
      "steel",
      cylZ(3.2, -18.5, 18.5, -256, -34, 12),
      cylZ(2.2, -18.2, 18.2, -303, -31.5, 12)
    );
  } else if (st.latch) {
    const L = st.latch;
    P.sdf("furniture", S.box(L[0], L[1], L[2], L[3], -7.5, 7.5, 2.5), 0.5);
  }
  if (st.tubes) {
    const [s0, s1, ty, tr0] = st.tubes;
    const dz = st.half - tr0 * 0.55;
    P.sdf(
      "furniture",
      S.union(
        S.cyl("x", s0, s1, ty, dz, tr0, 2.2),
        S.cyl("x", s0, s1, ty, -dz, tr0, 2.2)
      ),
      0.7
    );
    P.kit(
      "rubber",
      cylX(tr0 - 1, s1, s1 + 3, ty, dz, 24),
      cylX(tr0 - 1, s1, s1 + 3, ty, -dz, 24)
    );
  }
  if (st.riser)
    P.sdf(
      "furniture",
      S.extrude(
        outline(
          [
            [-282, 20],
            [-282, 28],
            [-290, 32],
            [-372, 32],
            [-380, 28],
            [-380, 20],
          ],
          4
        ),
        15,
        5
      ),
      0.8
    );
  if (style === "sopmod")
    P.kit(
      "steel",
      tubeX(6.5, 4.4, 0, 1)
        .rotateY(Math.PI / 2)
        .translate(-300, -12, st.half - 0.2),
      tubeX(6.5, 4.4, 0, 1)
        .rotateY(-Math.PI / 2)
        .translate(-300, -12, -st.half + 0.2)
    );
  else if (!own)
    P.kit(
      "steel",
      cylZ(4.5, st.half - 1, st.half + 0.4, -312, -24, 16),
      cylZ(4.5, -st.half - 0.4, -st.half + 1, -312, -24, 16)
    );
  return P.out();
}

/* ------------------------------------------------------------------ */
/* magazines                                                           */
/* ------------------------------------------------------------------ */

/**
 * A rounded body along the original curve, PMAG-style texture panels on the
 * lower sides and ribs on the front and back spines, a flared floor plate
 * with a front lip. The drum keeps its original model.
 */
export function realMagazine(
  style: MagStyle,
  rounds: number,
  tint: MagTint = "clear"
): PartGeo | null {
  if (style === "drum") return null;
  const L = MAG_LEN[rounds] ?? MAG_LEN[30];
  const XC = -28;
  const Y0 = -22;
  const S0 = 64;
  const R = 300;
  const HALF = 30.2;
  /** Point `off` mm in front of the magazine centreline, `s` mm down it. */
  const at = (s: number, off: number): Pt => {
    if (s <= S0) return [XC + off, Y0 - s];
    const w = (s - S0) / R;
    const bx = XC + R * (1 - Math.cos(w));
    const by = Y0 - S0 - R * Math.sin(w);
    return [bx + off * Math.cos(w), by + off * Math.sin(w)];
  };
  /** Band from s0 to s1 between offsets `fwd` and `aft`, n steps along. */
  const band = (
    s0: number,
    s1: number,
    fwd: number,
    aft: number,
    n: number
  ) => {
    const out: Pt[] = [];
    for (let v = 0; v <= n; v++) out.push(at(s0 + ((s1 - s0) * v) / n, fwd));
    for (let v = n; v >= 0; v--) out.push(at(s0 + ((s1 - s0) * v) / n, aft));
    return out;
  };
  const d = new Kit();
  const f: MatKey = style === "usgi" ? "black" : "furniture";
  const top = (mat: MatKey) => {
    d.add(
      mat,
      extrudeXZ(
        withHoles(
          rect(XC - HALF, XC + HALF, -11, 11, 1.5),
          rect(XC - HALF + 2.2, XC + HALF - 2.5, -8.6, 8.6, 1)
        ),
        Y0 - 9.5,
        Y0,
        0.5
      ),
      rbox(XC - HALF + 4, XC + HALF - 10, Y0 - 1.6, Y0 + 0.6, 6.2, 9.6, 0.6),
      rbox(XC - HALF + 4, XC + HALF - 10, Y0 - 1.6, Y0 + 0.6, -9.6, -6.2, 0.6)
    );
    d.add(
      "polymer",
      rbox(XC - HALF + 3, XC + HALF - 4, Y0 - 8.4, Y0 - 5.6, -8.2, 8.2, 0.8),
      rbox(XC - HALF + 3, XC + HALF - 4, Y0 - 6, Y0 - 4.7, 0.6, 8.2, 0.5)
    );
  };
  const moulded = style !== "usgi";
  const bodyBevel = moulded ? 2.4 : 1.1;
  // floor plate: wider than the body, a lip that juts forward, rounded all round
  const plate = (mat: MatKey) => {
    d.add(
      mat,
      extrudeXY(
        poly(
          band(
            L - 1.2,
            L + 5.6,
            HALF + (moulded ? 3.8 : 2.4),
            -HALF - (moulded ? 2 : 2.4),
            3
          ),
          moulded ? 2.2 : 1.2
        ),
        moulded ? -12.5 : -12.6,
        moulded ? 12.5 : 12.6,
        moulded ? 1.8 : 1.2,
        3
      )
    );
  };
  if (style === "lancer") {
    const m2: MatKey = tint === "clear" ? "glass" : "blued";
    top("steel");
    d.add(m2, extrudeXY(poly(band(9, L, HALF, -HALF, 22), 2), -11, 11, 2, 3));
    d.add(
      "polymer",
      extrudeXY(
        poly(band(L - 1, L + 5.5, HALF + 2.4, -HALF - 2.4, 2), 1.6),
        -12.6,
        12.6,
        1.6,
        3
      )
    );
    if (tint === "clear")
      for (let y = 14, w = 0; y < L - 10 && w < rounds; y += 5.6, w++) {
        const b = at(y + 3, -2);
        const tilt = y > S0 ? ((y - S0) / R) * (180 / Math.PI) : 0;
        const z = w % 2 ? 4.2 : -4.2;
        d.add(
          "brass",
          rotZ(cylX(4.6, b[0] - 27, b[0] + 19, b[1], z, 10), tilt, [
            b[0],
            b[1],
            0,
          ])
        );
      }
    if (tint === "smoke-gen2")
      for (let y = 96; y < L - 14; y += 11)
        d.add(
          "blued",
          extrudeXY(
            poly(band(y, y + 4.5, HALF - 2, -HALF + 2, 1), 1),
            -11.4,
            11.4,
            0.4
          )
        );
  } else {
    top(f);
    d.add(
      f,
      extrudeXY(poly(band(9, L, HALF, -HALF, 24), 2.2), -11, 11, bodyBevel, 3)
    );
    plate(style === "usgi" ? "steel" : "furniture");
  }
  if (style === "window")
    for (const k of [
      [10.8, 11.3],
      [-11.3, -10.8],
    ]) {
      d.add(
        "brass",
        extrudeXY(poly(band(26, L - 26, 4, -4, 12), 1.5), k[0], k[1])
      );
      d.add(
        "glass",
        extrudeXY(
          poly(band(25, L - 25, 5, -5, 12), 2),
          k[0] + (k[0] > 0 ? 0.4 : -0.3),
          k[1] + (k[0] > 0 ? 0.3 : -0.4)
        )
      );
    }
  if (style === "hex") {
    const hx = (cx: number, cy: number) =>
      Array.from({ length: 6 }, (_, x): Pt => {
        const v = (Math.PI / 3) * x + Math.PI / 6;
        return [cx + Math.cos(v) * 4.2, cy + Math.sin(v) * 4.2];
      });
    const hs: THREE.BufferGeometry[] = [];
    for (let hm = 26, hb = 0; hm < L - 16; hm += 7.6, hb++)
      for (const hS of hb % 2 ? [-18, -4, 10] : [-11, 3, 17]) {
        const hp = at(hm, hS);
        const kk = poly(hx(hp[0], hp[1]), 0.6);
        hs.push(
          extrudeXY(kk, 10.6, 11.6, 0.3, 1),
          extrudeXY(kk, -11.6, -10.6, 0.3, 1)
        );
      }
    d.add("furniture", merge(hs));
  }
  if (style === "pmag" || style === "window") {
    // lower-side texture: a raised lattice framing recessed panels (a wide and
    // a narrow column), as on the Gen M3
    const m0 = Math.max(34, L * 0.46);
    const m1 = L - 7;
    const rows = Math.max(1, Math.round((m1 - m0) / 21));
    const rh = (m1 - m0) / rows;
    const pads: THREE.BufferGeometry[] = [];
    const tA = -HALF + 2.2;
    const tB = HALF - 2.2;
    const tS = tA + (tB - tA) * 0.58;
    const rw = 1.25;
    const bar = (mA: number, mB: number, t0: number, t1: number) => {
      const sh = poly(band(mA, mB, t1, t0, 3), 0.5);
      pads.push(
        extrudeXY(sh, 10.5, 11.7, 0.35, 1),
        extrudeXY(sh, -11.7, -10.5, 0.35, 1)
      );
    };
    for (let ri = 0; ri <= rows; ri++) {
      const mm = m0 + ri * rh;
      bar(mm - rw, mm + rw, tA - rw, tB + rw);
    }
    if (style !== "window") bar(m0, m1, tS - rw, tS + rw);
    bar(m0, m1, tA - rw, tA + rw);
    bar(m0, m1, tB - rw, tB + rw);
    // ribs across the front and back spines
    for (let rm = m0 - 6; rm < m1; rm += 3.4) {
      pads.push(
        extrudeXY(
          poly(band(rm, rm + 1.5, HALF + 0.55, HALF - 1, 1), 0.4),
          -7,
          7,
          0.3,
          1
        )
      );
      pads.push(
        extrudeXY(
          poly(band(rm, rm + 1.5, -HALF + 1, -HALF - 0.55, 1), 0.4),
          -7,
          7,
          0.3,
          1
        )
      );
    }
    d.add(f, merge(pads));
  } else if (style === "usgi") {
    for (const kq of [
      [9, 12.2],
      [-12.2, -9],
    ])
      d.add(
        f,
        extrudeXY(
          poly(
            band(72, L - 8, kq[0] > 0 ? 13 : -9, kq[0] > 0 ? 9 : -13, 16),
            1.5
          ),
          -11.7,
          11.7,
          0.6,
          2
        )
      );
  }
  d.add(
    "brass",
    latheX(
      [
        [-53, 0],
        [-53, 4.8],
        [-19, 4.55],
        [-14.5, 3.25],
        [-9, 3.2],
        [-9, 0],
      ],
      -20.6,
      2.6,
      18
    )
  );
  d.add(
    "copper",
    latheX(
      [
        [-9.2, 0],
        [-9.2, 2.85],
        [-4, 2.7],
        [-0.5, 1.7],
        [1.6, 0.5],
        [1.9, 0],
      ],
      -20.6,
      2.6,
      18
    )
  );
  return d.build();
}

/* ------------------------------------------------------------------ */
/* receivers                                                           */
/* ------------------------------------------------------------------ */

/** Rounded rectangle ring in the XZ plane at height y (for lofts); nc points per corner. */
function roundedRing(
  x0: number,
  x1: number,
  z0: number,
  z1: number,
  r: number,
  y: number,
  nc: number
): Vec3[] {
  const pts: Vec3[] = [];
  const cs = [
    [x1 - r, z1 - r, 0],
    [x0 + r, z1 - r, 90],
    [x0 + r, z0 + r, 180],
    [x1 - r, z0 + r, 270],
  ];
  for (let k = 0; k < 4; k++)
    for (let j = 0; j <= nc; j++) {
      const a = ((cs[k][2] + (90 * j) / nc) * Math.PI) / 180;
      pts.push([cs[k][0] + r * Math.cos(a), y, cs[k][1] + r * Math.sin(a)]);
    }
  return pts;
}

/** Outline points with rounded corners and optional round holes [x, y, r]. */
function profile(pts: P3[], r: number, holes: [number, number, number][] = []) {
  const s = poly(pts, r);
  for (const h of holes) s.holes.push(circle(h[0], h[1], h[2]));
  return s;
}

/**
 * Lower receiver with a forged look: one solid fire-control section with a
 * machined pocket, a magwell that stands proud of it and flares at the
 * bottom, a raised fence round the magazine catch, a bolt-catch boss,
 * trigger-guard ears with pin holes and the receiver-extension tower. The
 * pins stay where they were.
 */
export function realLowerReceiver(): PartGeo {
  let body = extrudeXY(
    profile(
      [
        [-60, -19.5, 0],
        [-60, -46, 1],
        [-124, -46, 2],
        [-131, -62, 2],
        [-152, -55, 2.5],
        [-160, -40, 3],
        [-196, -36, 8],
        [-214, -22, 4],
        [-214, -14.8, 0],
        [-198.2, -14.8, 0],
        [-198.2, -19.5, 0],
      ],
      0,
      [
        [-181, -26, 3.3],
        [-141, -32, 4.9],
        [-100, -36, 2.1],
        [-79, -31, 2.1],
      ]
    ),
    -11.2,
    11.2,
    1.1,
    3
  );
  // fire-control pocket, trigger slot and the rear takedown-lug pocket
  body = cut(
    body,
    merge([
      box(-152, -66, -43.5, -15, -8.3, 8.3),
      box(-113, -86, -52, -40, -3.7, 3.7),
      box(-193, -171, -31, -15, -6.6, 6.6),
    ])
  );
  // magwell: two side walls (pivot-pin hole through the front lugs), a front
  // wall and a rear wall
  const wallP: P3[] = [
    [-62.5, -19.5, 0],
    [2, -19.5, 1],
    [6, -23, 2],
    [6, -32, 2],
    [4.6, -84, 1.5],
    [-62.5, -73.4, 1.5],
  ];
  const well = [
    extrudeXY(profile(wallP, 0, [[-14, -26, 3.3]]), 11.3, 13.9, 1.2, 3),
    extrudeXY(profile(wallP, 0, [[-14, -26, 3.3]]), -13.9, -11.3, 1.2, 3),
    extrudeXY(
      poly(
        [
          [2.5, -19.94],
          [6, -23],
          [6, -32],
          [4.6, -84],
          [2.5, -83.7],
        ],
        1
      ),
      -11.8,
      11.8
    ),
    extrudeXY(
      poly([
        [-62.5, -19.5],
        [-58.5, -19.5],
        [-58.5, -74.05],
        [-62.5, -73.4],
      ]),
      -11.8,
      11.8
    ),
  ];
  // flared mouth: a loft from the wall line out to a rounded lip, following
  // the slope of the magwell floor
  const R = (
    x0: number,
    x1: number,
    z0: number,
    z1: number,
    r: number,
    y: number
  ) => roundedRing(x0, x1, z0, z1, r, y, 4);
  const lipRings = [
    R(-62.6, 4.9, -13.9, 13.9, 1.6, 9.5),
    R(-63.3, 5.9, -14.7, 14.7, 2.2, 3.2),
    R(-63.6, 6.4, -15.15, 15.15, 2.5, 1.1),
    R(-63.2, 6.0, -14.8, 14.8, 2.2, -0.15),
    R(-58.2, 2.3, -11.0, 11.0, 1.2, -0.15),
    R(-58.5, 2.6, -11.3, 11.3, 1.2, 0.9),
    R(-58.5, 2.6, -11.3, 11.3, 1.2, 9.5),
  ];
  const slope = (Math.atan2(-10.5, 66.5) * 180) / Math.PI;
  const lip = rotZ(
    tr(loft(lipRings, { closed: true, caps: false }), 0, -73.4, 0),
    slope,
    [-62, -73.4, 0]
  );
  // raised fence round the magazine catch (right side) and the bolt-catch boss (left)
  const fence = cut(
    extrudeXY(
      profile(
        [
          [-73, -50.5],
          [-52.5, -50.5],
          [-52.5, -29.5],
          [-73, -29.5],
        ],
        4.2
      ),
      11.5,
      15.1,
      0.9,
      2
    ),
    box(-69.2, -56.3, -46.8, -33.2, 10, 16)
  );
  const boss = merge([
    cylY(3.6, -41, -20.5, -66.5, -12.4, 20),
    rbox(-75, -60, -40, -20.5, -13.8, -10.6, 1.4),
  ]);
  // trigger-guard ears: rounded lugs with pin holes, a pair at the magwell
  // and a pair at the grip
  const ear = (xc: number, yTop: number, yPin: number, side: number) => {
    const p = profile(
      [
        [xc - 5, yTop],
        [xc + 5, yTop],
        [xc + 4.4, yPin - 1],
        [xc + 2.6, yPin - 3.6],
        [xc - 2.6, yPin - 3.6],
        [xc - 4.4, yPin - 1],
      ],
      1.4,
      [[xc, yPin, 1.55]]
    );
    return side > 0
      ? extrudeXY(p, 5.8, 9.6, 0.6, 2)
      : extrudeXY(p, -9.6, -5.8, 0.6, 2);
  };
  const ears = [
    ear(-62, -69, -73.2, 1),
    ear(-62, -69, -73.2, -1),
    ear(-125, -60, -67, 1),
    ear(-125, -60, -67, -1),
  ];
  const tower = tubeX(17.2, 14.6, -214, -198.2, 0, 0, 48);
  const towerFlange = extrudeXY(
    profile(
      [
        [-214, -14.8],
        [-198.2, -14.8],
        [-198.2, -22],
        [-206, -26],
        [-214, -22],
      ],
      1.5
    ),
    -15.2,
    15.2,
    1.2,
    2
  );
  return new Kit()
    .add(
      "receiver",
      body,
      ...well,
      lip,
      fence,
      boss,
      ...ears,
      tower,
      towerFlange
    )
    .add(
      "steelBright",
      cylZ(1.4, -11.85, -11.2, -113, -32, 12),
      extrudeXY(
        poly([
          [-143.6, -21.6],
          [-138.4, -21.6],
          [-141, -25.6],
        ]),
        -11.85,
        -11.2
      )
    )
    .build();
}

/**
 * Upper receiver: one seamless shell (no joins along its length) with the
 * magwell opening and the ejection port machined out of it, the forward-
 * assist housing with a web, brass deflector, hinge bosses and lugs.
 */
export function realUpperReceiver(): PartGeo {
  const t = arc(0, 0, 16.5, -30, 38, 10);
  const e = arc(0, 0, 16.5, 142, 210, 10);
  const rail: Pt[] = [
    [10.6, 15],
    [10.6, 21],
    [-10.6, 21],
    [-10.6, 15],
  ];
  const outer = poly([
    [-13.5, -19.5, 0.8],
    [13.5, -19.5, 0.8],
    [13.5, -10],
    ...t,
    ...rail,
    ...e,
    [-13.5, -10],
  ]);
  const bore = poly([
    [8.8, 9.6],
    [8.8, 18.5],
    [-8.8, 18.5],
    [-8.8, 9.6],
    ...arc(0, 0, 13, 132.6, 407.4, 28),
  ]);
  let shell = extrudeZY(withHoles(outer, bore), -AR.UPPER_LEN, 0, 0.6, 2);
  shell = cut(
    shell,
    merge([
      box(-150, -24, -26, -7, -9, 9),
      extrudeXY(
        poly(
          [
            [-126, -9.5],
            [-54, -9.5],
            [-54, 5.5],
            [-126, 5.5],
          ],
          1.2
        ),
        8,
        22
      ),
    ])
  );
  const fa0 = tr(rotY(cylX(7.4, -22, 12, 0, 0, 32), 20), -160, 1.5, 17.5);
  const web = extrudeXY(
    poly(
      [
        [-178, -5.5],
        [-148, -5.5],
        [-153, -13],
        [-173, -13],
      ],
      2.2
    ),
    10.5,
    16.8,
    1.2,
    3
  );
  const faWeb = extrudeXY(
    poly(
      [
        [-180, 9],
        [-150, 6],
        [-150, -5],
        [-180, -5],
      ],
      3
    ),
    10.5,
    15.5,
    1.2,
    3
  );
  const defl = extrudeXZ(
    poly(
      [
        [-128, 15],
        [-128, 24.5],
        [-134, 25.2],
        [-148, 15],
      ],
      2
    ),
    -8,
    9,
    2,
    3
  );
  return new Kit()
    .add(
      "receiver",
      shell,
      picatinny(-194, -2, AR.RAIL_TOP, { phase: AR.RAIL_PHASE, neck: 9.2 }),
      fa0,
      web,
      faWeb,
      defl,
      tubeX(2.9, 1.5, -131, -126.5, -10.4, 17, 16),
      tubeX(2.9, 1.5, -53.5, -49, -10.4, 17, 16),
      rbox(-21, -7, -27.5, -18, -5.5, 5.5, 2.5, 3),
      rbox(-188, -174, -27.5, -18, -5.5, 5.5, 2.5, 3),
      tubeX(15.9, 13, -1, 16, 0, 0, 48)
    )
    .build();
}
