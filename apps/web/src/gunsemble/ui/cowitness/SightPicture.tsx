import type { ReactElement } from "react";
import type { Reticle, TopOptic } from "../../catalog/research/top-optics";
import { dotColor, topOptic } from "../../catalog/topOptics";
import type { CowitnessSettings } from "../../state/extras";
import { ironParts, type Project, type SightDistances } from "./ironParts";
import { ironById, ironDefault } from "./irons";
import { rangeScene } from "./range";
import { dotReticle, scopeReticle } from "./reticles";

/*
 * The first-person sight picture, drawn to scale from real sizes and
 * distances. Sizes are inches, measured from the eye: x across, y up, d
 * forward. P(x, y, d) projects a point onto the 1000 x 625 view.
 */

/** MOA per radian. */
const RAD = 3437.75;
/** View zoom: 1 is a natural first-person view; below 1 steps back to show the whole gun, above 1 moves in on the glass. */
export const VZ_MIN = 0.4;
export const VZ_MAX = 6;
const VZ_STEPS = [0.4, 0.55, 0.75, 1, 1.4, 2, 3, 4.5, 6];

/** The next view zoom step up (dir > 0) or down. */
export function vzStep(v: number, dir: number): number {
  const a = VZ_STEPS;
  if (dir > 0) {
    for (let i = 0; i < a.length; i++) if (a[i] > v + 0.01) return a[i];
    return VZ_MAX;
  }
  for (let i = a.length - 1; i >= 0; i--) if (a[i] < v - 0.01) return a[i];
  return VZ_MIN;
}

/** Horizontal field of view at zoom 1, MOA (about 16 degrees for a pistol held out, 25 for a rifle at the cheek). */
const FOV = { pistol: 1100, rifle: 1700 };
/** Lens coating cast by maker: most red dot glass reads slightly blue; EOTech windows read amber. */
const TINT: Record<string, [string, number]> = {
  Holosun: ["#3d7fff", 0.1],
  Trijicon: ["#5f9dff", 0.1],
  EOTech: ["#ff9a4d", 0.12],
  Aimpoint: ["#7f8dff", 0.08],
  "SIG Sauer": ["#5b95ff", 0.11],
  Vortex: ["#4f97ff", 0.11],
  Leupold: ["#6aa0ff", 0.1],
};

/**
 * Housing and lens sizes (inches) by optic type. lw, lh: lens; lr: lens
 * corner radius; side, top: housing walls; depth: hood or tube length in
 * front of the rear opening; len: overall length; base: height of the base
 * under the lens; wall: tube wall. Sizes a kind does not use are 0.
 */
interface OpticGeo {
  kind: "open" | "openRound" | "box" | "hood" | "tube" | "ocular";
  lw: number;
  lh: number;
  lr: number;
  side: number;
  top: number;
  depth: number;
  len: number;
  base: number;
  wall: number;
  /** brightness buttons under the rear window */
  buttons?: boolean;
}

const NO_GEO = {
  lw: 0,
  lh: 0,
  lr: 0,
  side: 0,
  top: 0,
  depth: 0,
  len: 0,
  base: 0,
  wall: 0,
};

/** Approximate housing and lens sizes (inches) by optic type. */
function opticGeo(o: TopOptic): OpticGeo {
  const id = o.id;
  if (o.cat === "pistol") {
    const micro =
      /407k|507k|rmsc|r0-elite|kingslayer|def-ccw|eps-carry|scs-carry|osight|rcr|venom|ff3/.test(
        id
      );
    const g: OpticGeo = {
      ...NO_GEO,
      kind: o.em === "enclosed" ? "box" : "open",
      lw: micro ? 0.76 : 0.9,
      lh: micro ? 0.53 : 0.64,
      lr: 0.1,
      side: 0.1,
      top: 0.14,
      depth: 0.42,
      len: micro ? 1.6 : 1.8,
      base: 0.26,
    };
    if (g.kind === "box") {
      g.depth = g.len - 0.3;
      g.side = 0.13;
      g.top = 0.17;
    }
    if (id === "aim-acro-p2") {
      g.lw = 0.66;
      g.lh = 0.62;
      g.lr = 0.13;
      g.side = 0.15;
      g.top = 0.18;
    }
    if (id === "trij-sro") {
      g.kind = "openRound";
      g.lw = g.lh = 0.98;
    }
    if (id === "leu-dpp") {
      g.lw = 0.98;
      g.lh = 0.71;
    }
    if (id === "holo-509t" || id === "holo-eps") {
      g.lw = 0.87;
      g.lh = 0.62;
    }
    return g;
  }
  if (o.cat === "holo")
    return id === "holo-510c"
      ? {
          ...NO_GEO,
          kind: "hood",
          lw: 1.3,
          lh: 0.92,
          lr: 0.08,
          side: 0.14,
          top: 0.22,
          depth: 1.3,
          len: 3.9,
          base: 0.5,
        }
      : {
          ...NO_GEO,
          kind: "box",
          lw: 1.18,
          lh: 0.84,
          lr: 0.06,
          side: 0.2,
          top: 0.34,
          depth: 2.6,
          len: 3.8,
          base: 0.45,
          buttons: !/exps/.test(id),
        };
  if (o.cat === "prism") return { ...NO_GEO, kind: "ocular" };
  if (o.em === "enclosed")
    return {
      ...NO_GEO,
      kind: "box",
      lw: 0.87,
      lh: 0.66,
      lr: 0.08,
      side: 0.16,
      top: 0.2,
      depth: 1.7,
      len: 2.1,
      base: 0.3,
    };
  if (o.em === "open")
    return {
      ...NO_GEO,
      kind: "hood",
      lw: 1.05,
      lh: 0.78,
      lr: 0.08,
      side: 0.12,
      top: 0.16,
      depth: 0.5,
      len: 2.6,
      base: 0.4,
    };
  const dia =
    (
      {
        "aim-t2": 0.71,
        "sig-romeo5": 0.79,
        "holo-403b": 0.79,
        "trij-mro": 0.98,
        "aim-pro": 0.89,
        "aim-duty-rds": 0.89,
        "vortex-strikefire2": 0.95,
        "vortex-sparc": 0.87,
        "bushnell-trs25": 0.98,
        "midten-1x25": 0.98,
      } as Record<string, number>
    )[id] || 0.85;
  const depth =
    (
      {
        "aim-t2": 2.0,
        "aim-pro": 3.6,
        "aim-duty-rds": 3.0,
        "trij-mro": 1.8,
      } as Record<string, number>
    )[id] || 2.4;
  return {
    ...NO_GEO,
    kind: "tube",
    lw: dia,
    lh: dia,
    wall: 0.2,
    depth,
    len: depth,
  };
}

/** A path command and its points: ["M", x, y], ["Q", x1, y1, x, y] ... or ["Z"]. */
type PathCmd = [string, ...number[]];

/**
 * What the shooter sees through optic o with the settings s: the range and
 * target, the optic housing and glass with its reticle, the iron sights, and
 * the gun and hands, each blurred by its distance from where the eye focuses.
 * uid keeps gradient and filter ids unique on the page.
 */
export function SightPicture({
  o,
  s,
  plat,
  uid,
}: {
  o: TopOptic;
  s: CowitnessSettings;
  plat: "pistol" | "rifle";
  uid?: string;
}) {
  const W = 1000;
  const H = 625;
  const idp = `gsx${uid || ""}`;
  const pp = plat === "pistol";
  const magOd = s.magOn && s.magId ? topOptic(s.magId) : null;
  const g = opticGeo(o);
  const ocular = !!o.mag || !!magOd || g.kind === "ocular";
  const zoom = o.mag
    ? s.zoom || 1
    : magOd
      ? Number.parseFloat(magOd.mag ?? "") || 3
      : 1;
  const vz = Math.min(VZ_MAX, Math.max(VZ_MIN, s.vz || 1));
  const low = s.light === "low";
  const near = s.focus === "sights";
  const k = (W / FOV[pp ? "pistol" : "rifle"]) * vz;
  const a = RAD * k;
  const C: [number, number] = ocular
    ? [500, 312 - (vz < 1 ? (1 / vz - 1) * 60 : 0)]
    : [500, 312 - (pp ? 117 : 80) * Math.min(1.7, 1 / vz)];
  const Dt = s.dist * 36;
  const ret: Reticle = o.ret.find((r) => r.id === s.ret) ||
    o.ret[0] || { id: "dot", n: "dot", k: "dot", s: 2 };
  const colour = dotColor(s.col);
  const hex = colour.hex;
  // the eye sees an illuminated dot with a soft halo around it, brighter in low light
  const bloom = (kk: number) =>
    /^(dot|cdot|ring|circle|cross)$/.test(ret.k) ? (
      <circle
        key="bloom"
        cx={C[0]}
        cy={C[1]}
        r={Math.max(5, (ret.s || 2) * kk * 1.5)}
        fill={hex}
        opacity={low ? 0.6 : 0.32}
        filter={`url(#${idp}bloom)`}
      />
    ) : null;
  let iron =
    s.iron === "none" ? null : ironById(s.iron) || ironById(ironDefault(plat));
  if (iron && iron.plat !== plat) iron = ironById(ironDefault(plat));
  let which = s.which || (s.mode === "none" ? "none" : "both");
  if (!iron) which = "none";
  // effective blur aperture (in); kept a little under a real pupil so the gun stays readable
  const pupil = low ? 0.12 : 0.045;
  const fsD = pp ? 27.2 : iron && iron.h === "fixed" ? 19.5 : 25.5;
  const focusD = near ? fsD : Dt;
  const blurAt = (d: number) =>
    Math.min(45, (pupil * Math.abs(1 / d - 1 / focusD) * a) / 3.2);
  const filters: ReactElement[] = [];
  /** A blur filter for things d inches away, or nothing when they are sharp enough. */
  const fid = (key: string, d: number) => {
    const sd = blurAt(d);
    if (sd < 0.4) return undefined;
    filters.push(
      <filter
        key={key}
        id={idp + key}
        filterUnits="userSpaceOnUse"
        x={-300}
        y={-300}
        width={W + 600}
        height={H + 600}
        colorInterpolationFilters="sRGB"
      >
        <feGaussianBlur stdDeviation={sd.toFixed(2)} />
      </filter>
    );
    return `url(#${idp}${key})`;
  };
  const pal = low
    ? {
        m0: "#14171b",
        m1: "#07080a",
        top: "#101215",
        edge: "#22262c",
        wallT: "#030304",
        wallS: "#060708",
        wallB: "#0b0c0e",
        poly: "#08090a",
        g0: "#151712",
        g1: "#090a08",
        seam: "#050605",
        hg: "#0b0c0e",
        hg2: "#08090b",
        rail: "#0e1012",
        slot: "#040505",
      }
    : {
        m0: "#434a54",
        m1: "#16191d",
        top: "#30353d",
        edge: "#7d8794",
        wallT: "#08090b",
        wallS: "#14171b",
        wallB: "#2c323a",
        poly: "#1c1f23",
        g0: "#5a5e50",
        g1: "#2e3129",
        seam: "#1d1f1a",
        hg: "#363c44",
        hg2: "#272c32",
        rail: "#3d434c",
        slot: "#111316",
      };
  const n1 = (v: number) => Math.round(v * 10) / 10;
  const P: Project = (x, y, d) => [C[0] + (x / d) * a, C[1] - (y / d) * a];
  const pth = (pts: [number, number][]) =>
    `M${pts.map((p) => `${n1(p[0])} ${n1(p[1])}`).join(" L")} Z`;
  const quad = (x0: number, x1: number, y: number, d0: number, d1: number) =>
    pth([P(x0, y, d0), P(x1, y, d0), P(x1, y, d1), P(x0, y, d1)]);
  /** A rectangle at distance d with rounded corners (one radius, or [tl, tr, br, bl]). */
  const rr = (
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    d: number,
    r: number | number[]
  ) => {
    const A = P(x0, y1, d);
    const B = P(x1, y0, d);
    const sc = a / d;
    const w = B[0] - A[0];
    const h = B[1] - A[1];
    const R = (Array.isArray(r) ? r : [r, r, r, r]).map((v) =>
      Math.max(0, Math.min(v * sc, w / 2, h / 2))
    );
    const L = A[0];
    const Tp = A[1];
    const Rt = B[0];
    const Bt = B[1];
    return `M${n1(L + R[0])} ${n1(Tp)} H${n1(Rt - R[1])} Q${n1(Rt)} ${n1(Tp)} ${n1(Rt)} ${n1(Tp + R[1])} V${n1(Bt - R[2])} Q${n1(Rt)} ${n1(Bt)} ${n1(Rt - R[2])} ${n1(Bt)} H${n1(L + R[3])} Q${n1(L)} ${n1(Bt)} ${n1(L)} ${n1(Bt - R[3])} V${n1(Tp + R[0])} Q${n1(L)} ${n1(Tp)} ${n1(L + R[0])} ${n1(Tp)} Z`;
  };
  const circ = (x: number, y: number, r: number, d: number) => {
    const c = P(x, y, d);
    const R = (r / d) * a;
    return `M${n1(c[0] - R)} ${n1(c[1])} a${n1(R)} ${n1(R)} 0 1 0 ${n1(2 * R)} 0 a${n1(R)} ${n1(R)} 0 1 0 ${n1(-2 * R)} 0 Z`;
  };
  /** A path of commands with points at distance d. */
  const hp = (cmds: PathCmd[], d: number) =>
    cmds
      .map(([op, ...nums]) => {
        if (op === "Z") return "Z";
        let out = op;
        for (let i = 0; i < nums.length; i += 2) {
          const q = P(nums[i], nums[i + 1], d);
          out += ` ${n1(q[0])} ${n1(q[1])}`;
        }
        return out;
      })
      .join(" ");
  /** Convex hull of screen points, as a path. */
  const hull = (pts0: [number, number][]) => {
    const pts = pts0.slice().sort((p, q) => p[0] - q[0] || p[1] - q[1]);
    const cross = (
      o0: [number, number],
      a1: [number, number],
      b1: [number, number]
    ) => (a1[0] - o0[0]) * (b1[1] - o0[1]) - (a1[1] - o0[1]) * (b1[0] - o0[0]);
    const lo: [number, number][] = [];
    const up: [number, number][] = [];
    for (let i = 0; i < pts.length; i++) {
      while (
        lo.length >= 2 &&
        cross(lo[lo.length - 2], lo[lo.length - 1], pts[i]) <= 0
      )
        lo.pop();
      lo.push(pts[i]);
    }
    for (let i = pts.length - 1; i >= 0; i--) {
      while (
        up.length >= 2 &&
        cross(up[up.length - 2], up[up.length - 1], pts[i]) <= 0
      )
        up.pop();
      up.push(pts[i]);
    }
    up.pop();
    lo.pop();
    return pth(lo.concat(up));
  };
  /** A rounded limb (finger, thumb, forearm) from one ellipse to another, as their hull. */
  const limb = (
    x0: number,
    y0: number,
    d0: number,
    r0: number,
    x1: number,
    y1: number,
    d1: number,
    r1: number,
    tip: boolean
  ) => {
    const pts: [number, number][] = [];
    for (let i = 0; i < 24; i++) {
      const t = (i / 24) * 2 * Math.PI;
      pts.push(
        P(x0 + Math.cos(t) * r0, y0 + Math.sin(t) * r0 * 0.85, d0),
        P(x1 + Math.cos(t) * r1, y1 + Math.sin(t) * r1 * 0.85, d1)
      );
      if (tip)
        pts.push(
          P(
            x1 + Math.cos(t) * r1 * 0.55,
            y1 + Math.sin(t) * r1 * 0.45,
            d1 + r1 * 0.75
          )
        );
    }
    return hull(pts);
  };
  const lowRect = (key: string) =>
    low ? (
      <rect
        key={key}
        x={-3000}
        y={-3000}
        width={7000}
        height={7000}
        fill="#03050a"
        opacity={0.85}
      />
    ) : null;
  const tint = TINT[o.b] || ["#6aa0ff", 0.1];
  const defs = [
    <linearGradient key="metal" id={`${idp}metal`} x1={0} y1={0} x2={0} y2={1}>
      <stop offset="0" stopColor={pal.m0} />
      <stop offset="0.18" stopColor={pal.m1} />
      <stop offset="1" stopColor={pal.m1} />
    </linearGradient>,
    <linearGradient key="wall" id={`${idp}wall`} x1={0} y1={0} x2={0} y2={1}>
      <stop offset="0" stopColor={pal.wallT} />
      <stop offset="0.55" stopColor={pal.wallS} />
      <stop offset="1" stopColor={pal.wallB} />
    </linearGradient>,
    <linearGradient key="slide" id={`${idp}slide`} x1={0} y1={0} x2={0} y2={1}>
      <stop offset="0" stopColor={low ? "#121417" : "#2a2f36"} />
      <stop offset="0.25" stopColor={low ? "#0a0b0d" : "#1a1d22"} />
      <stop offset="1" stopColor={low ? "#060708" : "#121418"} />
    </linearGradient>,
    <linearGradient
      key="gloveS"
      id={`${idp}gloveS`}
      x1={0}
      y1={0}
      x2={1}
      y2={1}
    >
      <stop offset="0" stopColor={low ? "#0f1012" : "#3d4045"} />
      <stop offset="0.5" stopColor={low ? "#08090a" : "#25272b"} />
      <stop offset="1" stopColor={low ? "#040405" : "#141518"} />
    </linearGradient>,
    <linearGradient key="glove" id={`${idp}glove`} x1={0} y1={0} x2={0} y2={1}>
      <stop offset="0" stopColor={low ? "#111214" : "#46494e"} />
      <stop offset="0.3" stopColor={low ? "#08090a" : "#2a2c30"} />
      <stop offset="1" stopColor={low ? "#040405" : "#17181b"} />
    </linearGradient>,
    <linearGradient key="glass" id={`${idp}glass`} x1={0} y1={0} x2={1} y2={1}>
      <stop offset="0" stopColor="#ffffff" stopOpacity={0.18} />
      <stop offset="0.28" stopColor="#ffffff" stopOpacity={0.04} />
      <stop offset="0.45" stopColor="#ffffff" stopOpacity={0} />
      <stop offset="0.56" stopColor="#ffffff" stopOpacity={0.08} />
      <stop offset="0.64" stopColor="#ffffff" stopOpacity={0} />
    </linearGradient>,
    <linearGradient key="coat" id={`${idp}coat`} x1={0} y1={0} x2={0} y2={1}>
      <stop offset="0" stopColor="#c48cff" stopOpacity={0.16} />
      <stop offset="0.22" stopColor="#7fd1ff" stopOpacity={0.04} />
      <stop offset="0.5" stopColor="#ffffff" stopOpacity={0} />
    </linearGradient>,
    <radialGradient key="pvig" id={`${idp}pvig`} cx="50%" cy="42%" r="72%">
      <stop offset="0.55" stopColor="#000" stopOpacity={0} />
      <stop offset="1" stopColor="#000" stopOpacity={0.32} />
    </radialGradient>,
    <radialGradient key="vig" id={`${idp}vig`} cx="50%" cy="50%" r="50%">
      <stop offset="0.8" stopColor="#000" stopOpacity={0} />
      <stop offset="1" stopColor="#000" stopOpacity={0.85} />
    </radialGradient>,
    <filter
      key="bloom"
      id={`${idp}bloom`}
      x="-400%"
      y="-400%"
      width="900%"
      height="900%"
      colorInterpolationFilters="sRGB"
    >
      <feGaussianBlur stdDeviation={3} />
    </filter>,
    <filter
      key="glow"
      id="gsx-glow"
      x="-200%"
      y="-200%"
      width="500%"
      height="500%"
    >
      <feGaussianBlur stdDeviation={2.2} result="b" />
      <feMerge>
        <feMergeNode in="b" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>,
  ];
  const parts: (ReactElement | null)[] = [];
  const sceneF = near ? fid("bs", Dt) : undefined;
  let reticleF: string | undefined;
  if (near) {
    const sd = Math.min(45, (pupil * (1 / fsD) * a) / 3.2);
    filters.push(
      <filter
        key="brt"
        id={`${idp}brt`}
        x="-300%"
        y="-300%"
        width="700%"
        height="700%"
        colorInterpolationFilters="sRGB"
      >
        <feGaussianBlur stdDeviation={sd.toFixed(2)} />
      </filter>
    );
    reticleF = `url(#${idp}brt)`;
  }

  if (ocular) {
    // Looking into an eyepiece: the image fills a round field; around it is the scope body.
    const kz = k * zoom;
    const az = RAD * kz;
    const R0 = (g.kind === "ocular" && !o.mag ? 560 : 660) * k;
    const blackOp = vz >= 1 ? 1 : Math.max(0, (vz - 0.55) / 0.45);
    parts.push(
      <g key="out" filter={fid("bout", 30)}>
        {rangeScene(C, a, Dt, idp, "o")}
      </g>,
      lowRect("lo1")
    );
    parts.push(
      <path
        key="rail"
        d={`M${C[0] - R0 * 0.3} ${C[1] + R0 * 1.25} L${C[0] + R0 * 0.3} ${C[1] + R0 * 1.25} L${C[0] + R0 * 1.9} 2400 L${C[0] - R0 * 1.9} 2400 Z`}
        fill={pal.hg}
      />
    );
    parts.push(
      <rect
        key="riser"
        x={C[0] - R0 * 0.4}
        y={C[1] + R0 * 1.05}
        width={R0 * 0.8}
        height={R0 * 0.35}
        rx={R0 * 0.04}
        fill={`url(#${idp}metal)`}
      />
    );
    parts.push(
      <rect
        key="tur"
        x={C[0] - R0 * 0.2}
        y={C[1] - R0 * 1.55}
        width={R0 * 0.4}
        height={R0 * 0.45}
        rx={R0 * 0.05}
        fill={pal.poly}
      />
    );
    parts.push(
      <rect
        key="tur2"
        x={C[0] + R0 * 1.18}
        y={C[1] - R0 * 0.2}
        width={R0 * 0.45}
        height={R0 * 0.4}
        rx={R0 * 0.05}
        fill={pal.poly}
      />
    );
    parts.push(
      <circle
        key="bell"
        cx={C[0]}
        cy={C[1]}
        r={R0 * 1.25}
        fill={`url(#${idp}metal)`}
      />
    );
    if (blackOp > 0)
      parts.push(
        <rect
          key="bg"
          x={-3000}
          y={-3000}
          width={7000}
          height={7000}
          fill="#020304"
          opacity={blackOp}
        />
      );
    parts.push(
      <clipPath key="cp" id={`${idp}eye`}>
        <circle cx={C[0]} cy={C[1]} r={R0} />
      </clipPath>
    );
    const inner: (ReactElement | null)[] = [
      <g key="sc" filter={sceneF}>
        {rangeScene(C, az, Dt, idp, "i")}
      </g>,
      lowRect("lo2"),
    ];
    const etched = /^(acss|bdc|duplex|ffp|chev)$/.test(ret.k);
    const rg =
      o.mag || etched
        ? scopeReticle(
            ret,
            hex,
            R0,
            kz,
            C,
            ret.k === "ffp" || (o.cat === "lpvo" && ret.k === "chev")
          )
        : dotReticle(ret, hex, kz, C);
    inner.push(
      <g key="ret" filter={reticleF}>
        {o.mag || etched ? null : bloom(kz)}
        {rg}
      </g>
    );
    inner.push(
      <circle key="vg" cx={C[0]} cy={C[1]} r={R0} fill={`url(#${idp}vig)`} />
    );
    inner.push(
      <circle key="gl" cx={C[0]} cy={C[1]} r={R0} fill={`url(#${idp}glass)`} />
    );
    parts.push(
      <g key="in" clipPath={`url(#${idp}eye)`}>
        {inner}
      </g>
    );
    parts.push(
      <circle
        key="rim"
        cx={C[0]}
        cy={C[1]}
        r={R0 * 1.03}
        fill="none"
        stroke="#15191e"
        strokeWidth={R0 * 0.07}
      />
    );
    parts.push(
      <circle
        key="rim2"
        cx={C[0]}
        cy={C[1]}
        r={R0 * 1.12}
        fill="none"
        stroke="#0b0e12"
        strokeWidth={R0 * 0.05}
      />
    );
  } else {
    const round = g.kind === "tube" || g.kind === "openRound";
    const lw = g.lw;
    const lh = g.lh;
    // distances from the eye
    const optR = pp ? 21.8 : o.cat === "pistol" ? 8.5 : 8;
    const dF =
      g.kind === "tube"
        ? optR + g.depth
        : g.kind === "box"
          ? optR + g.len - 0.1
          : optR + g.len - 0.12;
    const dRear = dF - g.depth; // rear opening of the hood, tube or rear window
    const hR = o.cw === "lower" ? 1.59 : 1.41; // AR mount heights for absolute and lower 1/3 co-witness
    // pistol: the slide top; rifle: the bottom of the optic body
    const yb =
      g.kind === "tube"
        ? -(lw / 2 + g.wall)
        : o.cat === "pistol"
          ? -(lh / 2 + 0.3)
          : -(lh / 2 + g.side + g.base);
    const slideR = 20.5;
    const D: SightDistances = pp
      ? { rs: 21.2, fs: fsD, slideR, hand: 19.6 }
      : { rs: 5.2, fs: fsD };
    const lensPath = round
      ? circ(0, 0, lw / 2, dF)
      : rr(-lw / 2, -lh / 2, lw / 2, lh / 2, dF, g.lr);
    const lensBot = -(lh / 2) / dF;
    const lensH = lh / dF;
    const mode = s.mode === "below" || s.mode === "lower" ? s.mode : "abs";
    const alpha =
      mode === "abs"
        ? 0
        : mode === "lower"
          ? lensBot + lensH / 3
          : pp
            ? (yb + 0.256) / D.rs
            : lensBot - 0.35 * lensH;
    const ir =
      which !== "none" && iron
        ? ironParts({
            iron,
            colId: s.ironCol,
            rcolId: s.ironRcol,
            which,
            low,
            plat,
            P,
            A: a,
            alpha,
            D,
            base: pp ? yb : -hR,
            fFront: fid("bf", D.fs),
            fRear: fid("br", D.rs),
            n1,
          })
        : { front: null, rear: null };

    parts.push(
      <g key="scene" filter={sceneF}>
        {rangeScene(C, a, Dt, idp, "r")}
      </g>,
      lowRect("lo")
    );

    // far parts of the gun
    if (!pp) {
      const fg: ReactElement[] = [];
      const hgN = 12.3;
      const hgF = iron && iron.h === "fixed" ? 19.2 : 27.2;
      for (const sg of [-1, 1]) {
        // handguard: top flats beside the rail, then chamfers down to the full width (M-LOK slots on the chamfers)
        fg.push(
          <path
            key={`ch${sg}`}
            d={pth([
              P(sg * 0.42, -hR - 0.19, hgN),
              P(sg * 0.42, -hR - 0.19, hgF),
              P(sg * 0.8, -hR - 0.5, hgF),
              P(sg * 0.8, -hR - 0.5, hgN),
            ])}
            fill={sg < 0 ? pal.hg : pal.hg2}
          />
        );
        fg.push(
          <path
            key={`uc${sg}`}
            d={pth([
              P(sg * 0.42, -hR - 0.19, 3.5),
              P(sg * 0.42, -hR - 0.19, hgN - 0.15),
              P(sg * 0.56, -hR - 0.5, hgN - 0.15),
              P(sg * 0.56, -hR - 0.5, 3.5),
            ])}
            fill={pal.hg2}
          />
        );
        for (let z = 13.1; z < hgF - 1.2; z += 1.75) {
          const t0 = 0.3;
          const t1 = 0.65;
          const x0 = sg * (0.42 + 0.38 * t0);
          const x1 = sg * (0.42 + 0.38 * t1);
          const y0 = -hR - 0.19 - 0.31 * t0;
          const y1 = -hR - 0.19 - 0.31 * t1;
          fg.push(
            <path
              key={`ml${sg}${z}`}
              d={pth([
                P(x0, y0, z),
                P(x0, y0, z + 1.2),
                P(x1, y1, z + 1.2),
                P(x1, y1, z),
              ])}
              fill={pal.slot}
            />
          );
        }
        // rail bevels
        fg.push(
          <path
            key={`rb${sg}`}
            d={pth([
              P(sg * 0.4175, -hR, 3.5),
              P(sg * 0.4175, -hR, hgF),
              P(sg * 0.42, -hR - 0.19, hgF),
              P(sg * 0.42, -hR - 0.19, 3.5),
            ])}
            fill={pal.hg2}
          />
        );
      }
      fg.push(
        <path
          key="rail"
          d={quad(-0.4175, 0.4175, -hR, 3.5, hgF)}
          fill={pal.rail}
        />
      );
      for (let zz = 3.8; zz < hgF - 0.2; zz += 0.394)
        if (Math.abs(zz - 12.2) > 0.3)
          fg.push(
            <path
              key={`sl${zz.toFixed(2)}`}
              d={quad(-0.4175, 0.4175, -hR, zz, zz + 0.206)}
              fill={pal.slot}
            />
          );
      for (const sg of [-1, 1]) {
        const p0 = P(sg * 0.41, -hR, 4);
        const p1 = P(sg * 0.41, -hR, hgF);
        fg.push(
          <line
            key={`re${sg}`}
            x1={n1(p0[0])}
            y1={n1(p0[1])}
            x2={n1(p1[0])}
            y2={n1(p1[1])}
            stroke={pal.edge}
            strokeOpacity={low ? 0.15 : 0.45}
            strokeWidth={1.2}
          />
        );
      }
      parts.push(
        <g key="far" filter={fid("bg", 16)}>
          {fg}
        </g>
      );
    }
    if (ir.front) parts.push(ir.front);
    if (!pp) {
      // support hand on the handguard (right-handed shooter): back of the hand on the left, thumb along the top, fingertips on the far side
      const glove = `url(#${idp}glove)`;
      const gloveS = `url(#${idp}gloveS)`;
      const sleeve = low ? "#07080a" : "#363b33";
      const hk2: ReactElement[] = [];
      for (const z of [17.7, 18.5, 19.3])
        hk2.push(
          <path
            key={`ft${z}`}
            d={limb(
              0.84,
              -hR - 0.62,
              z,
              0.15,
              0.86,
              -hR - 0.56,
              z + 0.28,
              0.13,
              true
            )}
            fill={gloveS}
          />
        );
      hk2.push(
        <path
          key="hb"
          d={limb(
            -1.12,
            -hR - 0.78,
            16.6,
            0.82,
            -0.96,
            -hR - 0.68,
            19.7,
            0.7,
            true
          )}
          fill={gloveS}
        />
      );
      hk2.push(
        <path
          key="fa"
          d={limb(-1.3, -hR - 1.55, 15.8, 1.0, -5.2, -11.5, 5.5, 1.9, false)}
          fill={sleeve}
        />
      );
      hk2.push(
        <path
          key="th"
          d={limb(
            -0.62,
            -hR - 0.14,
            17.2,
            0.29,
            -0.5,
            -hR - 0.08,
            20.9,
            0.23,
            true
          )}
          fill={glove}
          stroke={pal.seam}
          strokeWidth={1}
        />
      );
      parts.push(
        <g key="hand" filter={fid("bh", 18.5)}>
          {hk2}
        </g>
      );
    }

    // through the lens: coating cast, reflections and the reticle
    parts.push(
      <clipPath key="lc" id={`${idp}lens`}>
        <path d={lensPath} />
      </clipPath>
    );
    const etched2 = /^(acss|bdc|duplex|ffp|chev)$/.test(ret.k);
    parts.push(
      <g key="lens" clipPath={`url(#${idp}lens)`}>
        <rect
          x={-3000}
          y={-3000}
          width={7000}
          height={7000}
          fill={tint[0]}
          opacity={low ? tint[1] * 0.35 : tint[1]}
        />
        <path d={lensPath} fill={`url(#${idp}coat)`} opacity={low ? 0.3 : 1} />
        <path
          d={lensPath}
          fill={`url(#${idp}glass)`}
          opacity={low ? 0.25 : 1}
        />
        <path
          d={lensPath}
          fill="none"
          stroke="#000"
          strokeOpacity={0.45}
          strokeWidth={Math.max(2, (0.05 / dF) * a)}
          filter={fid("ble", 6)}
        />
        <g filter={reticleF}>
          {etched2 ? null : bloom(k)}
          {etched2
            ? scopeReticle(ret, hex, (lw / 2 / dF) * a, k, C, false)
            : dotReticle(ret, hex, k, C)}
        </g>
      </g>
    );

    // the optic housing
    let hz: ReactElement[] = [];
    const metal = `url(#${idp}metal)`;
    const mask = (key: string, hole: string) => {
      parts.push(
        <mask
          key={key}
          id={idp + key}
          maskUnits="userSpaceOnUse"
          x={-3000}
          y={-3000}
          width={7000}
          height={7000}
        >
          <rect x={-3000} y={-3000} width={7000} height={7000} fill="#fff" />
          <path d={hole} fill="#000" />
        </mask>
      );
      return `url(#${idp}${key})`;
    };
    /** Inner walls of the housing, from its rear opening at dr to the lens. */
    const walls = (dr: number, hw: number, hh: number) => {
      if (round)
        return [
          <path
            key="wl"
            d={`${circ(0, 0, hw, dr)} ${lensPath}`}
            fillRule="evenodd"
            fill={`url(#${idp}wall)`}
          />,
        ];
      const L = lw / 2;
      const Tt = lh / 2;
      return [
        <path
          key="wt"
          d={pth([P(-hw, hh, dr), P(hw, hh, dr), P(L, Tt, dF), P(-L, Tt, dF)])}
          fill={pal.wallT}
        />,
        <path
          key="wb"
          d={pth([
            P(-hw, -hh, dr),
            P(hw, -hh, dr),
            P(L, -Tt, dF),
            P(-L, -Tt, dF),
          ])}
          fill={pal.wallB}
        />,
        <path
          key="wlf"
          d={pth([
            P(-hw, hh, dr),
            P(-hw, -hh, dr),
            P(-L, -Tt, dF),
            P(-L, Tt, dF),
          ])}
          fill={pal.wallS}
        />,
        <path
          key="wrt"
          d={pth([P(hw, hh, dr), P(hw, -hh, dr), P(L, -Tt, dF), P(L, Tt, dF)])}
          fill={pal.wallS}
        />,
      ];
    };
    const topEdge = (
      key: string,
      x0: number,
      x1: number,
      y: number,
      d: number
    ) => {
      const p0 = P(x0, y, d);
      const p1 = P(x1, y, d);
      return (
        <line
          key={key}
          x1={p0[0]}
          y1={p0[1] + 1}
          x2={p1[0]}
          y2={p1[1] + 1}
          stroke={pal.edge}
          strokeOpacity={0.75}
          strokeWidth={Math.max(1, (0.025 / d) * a)}
        />
      );
    };
    const ow = lw / 2 + (g.side || 0.1);
    const top = lh / 2 + (g.top || 0.14);
    if (!pp) {
      // mount riser down to the rail
      const dM = g.kind === "tube" ? dRear + 0.4 : dF - g.len + 0.3;
      const mw = g.kind === "box" ? 0.5 : 0.34;
      hz.push(
        <path
          key="clamp"
          d={rr(
            -0.52,
            -hR - 0.14,
            0.52,
            -hR + 0.3,
            dM + 0.15,
            [0.05, 0.05, 0.02, 0.02]
          )}
          fill={metal}
        />
      );
      hz.push(
        <path
          key="qd"
          d={rr(0.48, -hR - 0.06, 0.86, -hR + 0.24, dM + 0.6, 0.09)}
          fill={pal.poly}
          stroke={pal.edge}
          strokeOpacity={0.25}
          strokeWidth={1}
        />
      );
      hz.push(topEdge("cte", -0.47, 0.47, -hR + 0.3, dM + 0.15));
      hz.push(
        <path
          key="riser"
          d={rr(-mw, -hR + 0.28, mw, yb + 0.02, dM, [0, 0, 0.02, 0.02])}
          fill={metal}
        />
      );
      hz.push(topEdge("rte", -mw + 0.05, mw - 0.05, yb + 0.02, dM));
    }
    if (g.kind === "tube") {
      const ro = lw / 2 + g.wall;
      const ri = lw / 2 + 0.04;
      const dmid = (dRear + dF) / 2;
      hz.push(
        <path
          key="tt"
          d={rr(-0.3, ro - 0.12, 0.3, ro + 0.36, dmid, [0.07, 0.07, 0, 0])}
          fill={metal}
        />
      );
      hz.push(
        <path
          key="tw"
          d={rr(ro - 0.12, -0.3, ro + 0.36, 0.3, dmid, [0, 0.07, 0.07, 0])}
          fill={pal.poly}
        />
      );
      hz = hz.concat(walls(dRear, ri, ri));
      hz.push(
        <path
          key="ring"
          d={circ(0, 0, ro, dRear)}
          fill={metal}
          mask={mask("mt", circ(0, 0, ri, dRear))}
        />
      );
      const arc0 = P(-ro * 0.7, ro * 0.71, dRear);
      const arc1 = P(ro * 0.7, ro * 0.71, dRear);
      const Rr = (ro / dRear) * a;
      hz.push(
        <path
          key="hl"
          d={`M${n1(arc0[0])} ${n1(arc0[1])} A${n1(Rr)} ${n1(Rr)} 0 0 1 ${n1(arc1[0])} ${n1(arc1[1])}`}
          fill="none"
          stroke={pal.edge}
          strokeOpacity={0.6}
          strokeWidth={Math.max(1, (0.03 / dRear) * a)}
        />
      );
    } else if (g.kind === "box") {
      const hw = lw / 2 + 0.03;
      const hh = lh / 2 + 0.03;
      hz = hz.concat(walls(dRear, hw, hh));
      const rearWin = rr(-hw, -hh, hw, hh, dRear, g.lr);
      parts.push(
        <clipPath key="rw" id={`${idp}rw`}>
          <path d={rearWin} />
        </clipPath>
      );
      hz.push(
        <g key="rglass" clipPath={`url(#${idp}rw)`}>
          <rect
            x={-3000}
            y={-3000}
            width={7000}
            height={7000}
            fill={tint[0]}
            opacity={tint[1] * 0.5}
          />
          <path d={rearWin} fill={`url(#${idp}glass)`} opacity={0.8} />
        </g>
      );
      hz.push(
        <path
          key="face"
          d={rr(-ow, yb, ow, top, dRear, [0.16, 0.16, 0.05, 0.05])}
          fill={metal}
          mask={mask("mb", rearWin)}
        />
      );
      hz.push(topEdge("te", -ow + 0.15, ow - 0.15, top, dRear));
      if (g.buttons)
        for (const sg of [-1, 1])
          hz.push(
            <path
              key={`bt${sg}`}
              d={rr(
                sg > 0 ? 0.14 : -0.34,
                -hh - 0.24,
                sg > 0 ? 0.34 : -0.14,
                -hh - 0.1,
                dRear - 0.02,
                0.035
              )}
              fill="#0b0c0e"
              stroke={pal.edge}
              strokeOpacity={0.4}
              strokeWidth={1}
            />
          );
    } else {
      // open emitter: a hood around the lens at the front, a low base with the emitter behind it
      const dH = dF - g.depth;
      const ohw = lw / 2 + 0.02;
      const ohh = lh / 2 + 0.02;
      hz = hz.concat(walls(dH, ohw, ohh));
      const hole = round
        ? circ(0, 0, lw / 2 + 0.02, dH)
        : rr(-ohw, -ohh, ohw, ohh, dH, g.lr);
      const hoodOuter = round
        ? `${circ(0, 0, lw / 2 + 0.12, dH)} ${rr(-(lw / 2 + 0.12), yb, lw / 2 + 0.12, 0, dH, 0)}`
        : rr(-ow, yb, ow, top, dH, [0.2, 0.2, 0, 0]);
      hz.push(
        <path key="hood" d={hoodOuter} fill={metal} mask={mask("mh", hole)} />
      );
      hz.push(
        topEdge("he", -ow + 0.18, ow - 0.18, round ? lw / 2 + 0.12 : top, dH)
      );
      const dB0 = dF - g.len;
      const bt = yb + g.base;
      hz.push(
        <path key="btop" d={quad(-ow, ow, bt, dB0, dH)} fill={pal.top} />
      );
      hz.push(
        <path
          key="emit"
          d={rr(
            -0.16,
            bt - 0.01,
            0.16,
            bt + 0.17,
            dB0 + 0.3,
            [0.06, 0.06, 0, 0]
          )}
          fill="#15181c"
        />
      );
      const eg = P(0.05, bt + 0.12, dB0 + 0.3);
      hz.push(
        <circle
          key="eg"
          cx={eg[0]}
          cy={eg[1]}
          r={Math.max(0.8, (0.025 / (dB0 + 0.3)) * a)}
          fill="#9fb4c8"
          opacity={low ? 0.2 : 0.5}
        />
      );
      hz.push(
        <path
          key="brear"
          d={rr(-ow, yb, ow, bt, dB0, [0.05, 0.05, 0.02, 0.02])}
          fill={metal}
        />
      );
      hz.push(topEdge("be", -ow + 0.06, ow - 0.06, bt, dB0));
    }
    parts.push(
      <g key="housing" filter={fid("bo", (dRear + dF) / 2)}>
        {hz}
      </g>
    );

    // near parts: slide, rear sight, hands (pistol) or the rear sight (rifle)
    if (pp) {
      const sb = yb - 1.15; // slide bottom
      // slide top between the rear face and the optic plate (the eye sits just above it, so it is a thin band)
      parts.push(
        <g key="slide" filter={fid("bn", slideR + 0.5)}>
          <path
            d={pth([
              P(-0.36, yb, slideR),
              P(0.36, yb, slideR),
              P(0.36, yb, optR + 0.05),
              P(-0.36, yb, optR + 0.05),
            ])}
            fill={pal.top}
          />
        </g>
      );
      if (ir.rear) parts.push(ir.rear);
      const sl: ReactElement[] = [];
      const dS = slideR;
      const slideFace = pth([
        P(-0.36, yb, dS),
        P(0.36, yb, dS),
        P(0.5, yb - 0.15, dS),
        P(0.5, sb, dS),
        P(-0.5, sb, dS),
        P(-0.5, yb - 0.15, dS),
      ]);
      sl.push(<path key="rf" d={slideFace} fill={`url(#${idp}slide)`} />);
      sl.push(
        <path
          key="bp"
          d={rr(-0.27, sb + 0.14, 0.27, yb - 0.24, dS - 0.01, 0.04)}
          fill={low ? "#08090b" : "#1b1f24"}
          stroke={low ? "#040405" : "#0b0d10"}
          strokeWidth={1.2}
        />
      );
      sl.push(
        <path
          key="ch"
          d={`M${pth([
            P(-0.5, yb - 0.15, dS),
            P(-0.36, yb, dS),
            P(0.36, yb, dS),
            P(0.5, yb - 0.15, dS),
          ]).slice(1, -2)}`}
          fill="none"
          stroke={pal.edge}
          strokeOpacity={low ? 0.25 : 0.7}
          strokeWidth={Math.max(1, (0.02 / dS) * a)}
        />
      );
      // frame under the slide: the beavertail tang reaches back over the web of the hand
      sl.push(
        <path
          key="fr"
          d={rr(-0.55, sb - 0.5, 0.55, sb + 0.01, dS + 0.3, [0.02, 0.02, 0, 0])}
          fill={pal.poly}
        />
      );
      sl.push(
        <path
          key="tang"
          d={rr(
            -0.45,
            sb - 0.42,
            0.45,
            sb - 0.02,
            19.7,
            [0.2, 0.2, 0.05, 0.05]
          )}
          fill={pal.poly}
        />
      );
      sl.push(
        <path
          key="tangE"
          d={hp(
            [
              ["M", -0.38, sb - 0.05],
              ["Q", 0, sb + 0.02, 0.38, sb - 0.05],
            ],
            19.7
          )}
          fill="none"
          stroke={pal.edge}
          strokeOpacity={low ? 0.15 : 0.35}
          strokeWidth={1}
        />
      );
      parts.push(
        <g key="slide2" filter={fid("bn2", dS)}>
          {sl}
        </g>
      );
      // hands, seen from behind: strong hand high on the grip under the tang, support hand wrapped over it, both thumbs forward on the left
      const hd = 19.6;
      const hk: ReactElement[] = [];
      const glove = `url(#${idp}glove)`;
      const gloveS = `url(#${idp}gloveS)`;
      // forearms run back and down toward the elbows (seen when zoomed out); glove cuffs sit over the sleeves
      const sleeve = low ? "#07080a" : "#363b33";
      hk.push(
        <path
          key="fa1"
          d={limb(0.55, sb - 3.0, 19.0, 0.85, 4.4, -11, 6.5, 1.7, false)}
          fill={sleeve}
        />
      );
      hk.push(
        <path
          key="fa2"
          d={limb(-0.6, sb - 2.95, 19.0, 0.82, -4.6, -11, 6.5, 1.7, false)}
          fill={sleeve}
        />
      );
      // strong hand: web under the tang, back of the hand to the right
      hk.push(
        <path
          key="sh"
          d={hp(
            [
              ["M", -0.45, sb - 0.38],
              ["C", -0.2, sb - 0.28, 0.25, sb - 0.28, 0.5, sb - 0.36],
              ["C", 0.8, sb - 0.45, 1.05, sb - 0.62, 1.2, sb - 0.9],
              ["L", 1.35, sb - 1.6],
              ["C", 1.4, sb - 2.0, 1.35, sb - 2.6, 1.15, sb - 3.3],
              ["Q", 0.5, sb - 3.65, -0.2, sb - 3.3],
              ["Z"],
            ],
            hd
          )}
          fill={glove}
        />
      );
      hk.push(
        <path
          key="shk"
          d={hp(
            [
              ["M", 0.62, sb - 0.5],
              ["C", 0.85, sb - 0.62, 1.05, sb - 0.85, 1.15, sb - 1.15],
              ["M", 0.5, sb - 0.9],
              ["C", 0.75, sb - 1.0, 0.95, sb - 1.25, 1.05, sb - 1.6],
            ],
            hd
          )}
          fill="none"
          stroke={pal.seam}
          strokeWidth={Math.max(1, (0.02 / hd) * a)}
          opacity={0.6}
        />
      );
      // support hand: heel of the hand on the left of the grip, fingers wrapping the front
      hk.push(
        <path
          key="su"
          d={hp(
            [
              ["M", -0.5, sb - 0.1],
              ["C", -0.8, sb - 0.18, -1.15, sb - 0.45, -1.32, sb - 0.85],
              ["L", -1.48, sb - 1.6],
              ["C", -1.52, sb - 2.1, -1.45, sb - 2.7, -1.3, sb - 3.3],
              ["Q", -0.5, sb - 3.65, 0.25, sb - 3.3],
              ["L", 0.28, sb - 1.5],
              ["C", 0.18, sb - 1.0, -0.12, sb - 0.55, -0.5, sb - 0.1],
              ["Z"],
            ],
            hd - 0.15
          )}
          fill={gloveS}
        />
      );
      hk.push(
        <path
          key="suk"
          d={hp(
            [
              ["M", 0.28, sb - 1.5],
              ["C", 0.18, sb - 1.0, -0.12, sb - 0.55, -0.5, sb - 0.1],
            ],
            hd - 0.15
          )}
          fill="none"
          stroke={pal.seam}
          strokeWidth={Math.max(1, (0.025 / hd) * a)}
        />
      );
      const seam = (key: string, cmds: PathCmd[], d: number, op: number) => (
        <path
          key={key}
          d={hp(cmds, d)}
          fill="none"
          stroke={pal.seam}
          strokeWidth={Math.max(1, (0.03 / d) * a)}
          opacity={op}
        />
      );
      hk.push(
        seam(
          "cu1",
          [
            ["M", 1.27, sb - 2.85],
            ["Q", 0.5, sb - 3.2, -0.15, sb - 2.95],
          ],
          hd,
          0.8
        ),
        seam(
          "cu2",
          [
            ["M", -1.4, sb - 2.85],
            ["Q", -0.55, sb - 3.2, 0.25, sb - 2.95],
          ],
          hd - 0.15,
          0.8
        ),
        seam(
          "kn",
          [
            ["M", -1.35, sb - 1.25],
            ["Q", -0.6, sb - 1.5, 0.22, sb - 1.62],
          ],
          hd - 0.15,
          0.45
        )
      );
      // thumbs forward along the frame, support thumb low, strong thumb resting on it
      hk.push(
        <path
          key="t1"
          d={limb(
            -0.78,
            sb - 0.2,
            20.0,
            0.3,
            -0.67,
            sb - 0.12,
            24.4,
            0.24,
            true
          )}
          fill={gloveS}
          stroke={pal.seam}
          strokeWidth={1}
        />
      );
      hk.push(
        <path
          key="t2"
          d={limb(
            -0.86,
            sb + 0.13,
            19.7,
            0.32,
            -0.75,
            sb + 0.11,
            22.4,
            0.27,
            true
          )}
          fill={glove}
          stroke={pal.seam}
          strokeWidth={1}
        />
      );
      const ridge = (
        key: string,
        x0: number,
        y0: number,
        d0: number,
        r0: number,
        x1: number,
        y1: number,
        d1: number,
        r1: number
      ) => {
        const p0 = P(x0 + r0 * 0.15, y0 + r0 * 0.6, d0);
        const p1 = P(x1 + r1 * 0.15, y1 + r1 * 0.55, d1);
        return (
          <line
            key={key}
            x1={n1(p0[0])}
            y1={n1(p0[1])}
            x2={n1(p1[0])}
            y2={n1(p1[1])}
            stroke={low ? "#1a1c1f" : "#5d6168"}
            strokeOpacity={0.35}
            strokeLinecap="round"
            strokeWidth={Math.max(1, ((r1 * 0.22) / d1) * a)}
          />
        );
      };
      hk.push(
        ridge("t1h", -0.78, sb - 0.2, 20.2, 0.3, -0.67, sb - 0.12, 24.2, 0.24),
        ridge("t2h", -0.86, sb + 0.13, 19.9, 0.32, -0.75, sb + 0.11, 22.3, 0.27)
      );
      parts.push(
        <g key="hands" filter={fid("bh", hd)}>
          {hk}
        </g>
      );
    } else if (ir.rear) parts.push(ir.rear);
  }
  parts.push(
    <rect
      key="pv"
      x={0}
      y={0}
      width={W}
      height={H}
      fill={`url(#${idp}pvig)`}
      pointerEvents="none"
    />
  );
  const magnified = ocular && zoom > 1;
  const ironLbl =
    !ocular && iron && which !== "none"
      ? `, ${iron.b} ${iron.n}${which === "front" ? " (front only)" : which === "rear" ? " (rear only)" : ""}`
      : "";
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label={`Shooter's view through the ${o.b} ${o.n} at ${s.dist} yd${magnified ? `, ${zoom}x` : ""} with the ${ret.n} in ${colour.label.toLowerCase()}${ironLbl}${low ? ", low light" : ""}${near ? ", eye focused on the front sight" : ""}, view zoom ${vz}x`}
    >
      <defs>
        {defs}
        {filters}
      </defs>
      {parts}
    </svg>
  );
}
