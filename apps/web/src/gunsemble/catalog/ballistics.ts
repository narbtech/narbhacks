/**
 * A small point-mass exterior ballistics solver (G1 and G7 drag) for the zero
 * and holdover card (ui/owner/ZeroPanel.tsx). Moved here from Dominic's
 * version of the app (owner_bal.js) with the same arithmetic, step for step,
 * so the two give the same numbers.
 *
 * Model (SI inside; yards, inches, fps and grains outside):
 * - Drag deceleration a = (pi/8) * rho * Cd(Mach) * v^2 / BC_SI, where
 *   BC_SI = BC (lb/in^2) * 703.0696 kg/m^2 (the standard projectile is 1 lb, 1 in).
 * - Cd(Mach) from the standard G1 or G7 table, linear in Mach.
 * - Gravity 9.80665 m/s^2, flat fire, horizontal line of sight. No spin drift,
 *   Coriolis or aerodynamic jump.
 * - Classic 4th-order Runge-Kutta with horizontal distance as the independent
 *   variable (horizontal speed stays positive in flat fire), 1 yard steps by
 *   default. A node is kept at every whole yard; values between nodes use
 *   cubic Hermite interpolation (path and time) or linear (speed).
 * - Wind: lag-time rule, drift = W * (t - x / v0), full-value crosswind.
 */

type DragRow = readonly [mach: number, cd: number];

/**
 * Standard G1 drag function, [Mach, Cd] (79 points), copied number for number
 * from py-ballisticcalc 3.1.1, TableG1 in py_ballisticcalc/drag_tables.py
 * (https://github.com/o-murphy/py-ballisticcalc, LGPL-3.0), checked identical
 * to its master branch on 2026-12-08. py-ballisticcalc credits JBM
 * Ballistics' published C code as the basis of its point-mass model.
 */
export const G1_DRAG: readonly DragRow[] = [
  [0.0, 0.2629],
  [0.05, 0.2558],
  [0.1, 0.2487],
  [0.15, 0.2413],
  [0.2, 0.2344],
  [0.25, 0.2278],
  [0.3, 0.2214],
  [0.35, 0.2155],
  [0.4, 0.2104],
  [0.45, 0.2061],
  [0.5, 0.2032],
  [0.55, 0.202],
  [0.6, 0.2034],
  [0.7, 0.2165],
  [0.725, 0.223],
  [0.75, 0.2313],
  [0.775, 0.2417],
  [0.8, 0.2546],
  [0.825, 0.2706],
  [0.85, 0.2901],
  [0.875, 0.3136],
  [0.9, 0.3415],
  [0.925, 0.3734],
  [0.95, 0.4084],
  [0.975, 0.4448],
  [1.0, 0.4805],
  [1.025, 0.5136],
  [1.05, 0.5427],
  [1.075, 0.5677],
  [1.1, 0.5883],
  [1.125, 0.6053],
  [1.15, 0.6191],
  [1.2, 0.6393],
  [1.25, 0.6518],
  [1.3, 0.6589],
  [1.35, 0.6621],
  [1.4, 0.6625],
  [1.45, 0.6607],
  [1.5, 0.6573],
  [1.55, 0.6528],
  [1.6, 0.6474],
  [1.65, 0.6413],
  [1.7, 0.6347],
  [1.75, 0.628],
  [1.8, 0.621],
  [1.85, 0.6141],
  [1.9, 0.6072],
  [1.95, 0.6003],
  [2.0, 0.5934],
  [2.05, 0.5867],
  [2.1, 0.5804],
  [2.15, 0.5743],
  [2.2, 0.5685],
  [2.25, 0.563],
  [2.3, 0.5577],
  [2.35, 0.5527],
  [2.4, 0.5481],
  [2.45, 0.5438],
  [2.5, 0.5397],
  [2.6, 0.5325],
  [2.7, 0.5264],
  [2.8, 0.5211],
  [2.9, 0.5168],
  [3.0, 0.5133],
  [3.1, 0.5105],
  [3.2, 0.5084],
  [3.3, 0.5067],
  [3.4, 0.5054],
  [3.5, 0.504],
  [3.6, 0.503],
  [3.7, 0.5022],
  [3.8, 0.5016],
  [3.9, 0.501],
  [4.0, 0.5006],
  [4.2, 0.4998],
  [4.4, 0.4995],
  [4.6, 0.4992],
  [4.8, 0.499],
  [5.0, 0.4988],
];

/** Standard G7 drag function, [Mach, Cd] (84 points), from the same file (TableG7). */
export const G7_DRAG: readonly DragRow[] = [
  [0.0, 0.1198],
  [0.05, 0.1197],
  [0.1, 0.1196],
  [0.15, 0.1194],
  [0.2, 0.1193],
  [0.25, 0.1194],
  [0.3, 0.1194],
  [0.35, 0.1194],
  [0.4, 0.1193],
  [0.45, 0.1193],
  [0.5, 0.1194],
  [0.55, 0.1193],
  [0.6, 0.1194],
  [0.65, 0.1197],
  [0.7, 0.1202],
  [0.725, 0.1207],
  [0.75, 0.1215],
  [0.775, 0.1226],
  [0.8, 0.1242],
  [0.825, 0.1266],
  [0.85, 0.1306],
  [0.875, 0.1368],
  [0.9, 0.1464],
  [0.925, 0.166],
  [0.95, 0.2054],
  [0.975, 0.2993],
  [1.0, 0.3803],
  [1.025, 0.4015],
  [1.05, 0.4043],
  [1.075, 0.4034],
  [1.1, 0.4014],
  [1.125, 0.3987],
  [1.15, 0.3955],
  [1.2, 0.3884],
  [1.25, 0.381],
  [1.3, 0.3732],
  [1.35, 0.3657],
  [1.4, 0.358],
  [1.5, 0.344],
  [1.55, 0.3376],
  [1.6, 0.3315],
  [1.65, 0.326],
  [1.7, 0.3209],
  [1.75, 0.316],
  [1.8, 0.3117],
  [1.85, 0.3078],
  [1.9, 0.3042],
  [1.95, 0.301],
  [2.0, 0.298],
  [2.05, 0.2951],
  [2.1, 0.2922],
  [2.15, 0.2892],
  [2.2, 0.2864],
  [2.25, 0.2835],
  [2.3, 0.2807],
  [2.35, 0.2779],
  [2.4, 0.2752],
  [2.45, 0.2725],
  [2.5, 0.2697],
  [2.55, 0.267],
  [2.6, 0.2643],
  [2.65, 0.2615],
  [2.7, 0.2588],
  [2.75, 0.2561],
  [2.8, 0.2533],
  [2.85, 0.2506],
  [2.9, 0.2479],
  [2.95, 0.2451],
  [3.0, 0.2424],
  [3.1, 0.2368],
  [3.2, 0.2313],
  [3.3, 0.2258],
  [3.4, 0.2205],
  [3.5, 0.2154],
  [3.6, 0.2106],
  [3.7, 0.206],
  [3.8, 0.2017],
  [3.9, 0.1975],
  [4.0, 0.1935],
  [4.2, 0.1861],
  [4.4, 0.1793],
  [4.6, 0.173],
  [4.8, 0.1672],
  [5.0, 0.1618],
];

/** Units and physical constants. */
export const BAL = {
  /** m per yard */
  YD: 0.9144,
  /** m per inch */
  IN: 0.0254,
  /** m per foot */
  FT: 0.3048,
  /** standard gravity, m/s^2 */
  G: 9.80665,
  /** kg/m^2 per lb/in^2 (1 lb / 1 in^2) */
  BC_SI: 703.0696,
  /** ICAO sea-level air density, kg/m^3 (59 F, 29.92 inHg, dry) */
  RHO0: 1.225,
  /** ICAO sea-level temperature, K (59 F) */
  T0: 288.15,
  /** ICAO sea-level pressure, inHg */
  P0: 29.92,
  /** ICAO temperature lapse rate, K/m */
  LAPSE: 0.0065,
  /** barometric exponent g*M/(R*L) */
  PEXP: 5.25588,
  /** gamma * R for dry air (1.4 * 287.053), J/(kg K) */
  GR: 401.874,
  /** inches per second per mph */
  MPH_INS: 17.6,
  /** kg per grain */
  KG_GR: 6.479891e-5,
  /** joules per ft-lbf */
  J_FTLB: 1.3558179483,
  /** MOA per radian */
  MOA: 10800 / Math.PI,
  /** m/s: below this horizontal speed the bullet is treated as stopped */
  VMIN: 15,
  /** longest distance (yards) the solver tracks */
  MAXYD: 5000,
} as const;

export type DragModel = "G1" | "G7";

/** A drag table split into parallel arrays for a fast lookup. */
interface DragTable {
  m: number[];
  c: number[];
  n: number;
}

function prep(tab: readonly DragRow[]): DragTable {
  const m: number[] = [];
  const c: number[] = [];
  for (let i = 0; i < tab.length; i++) {
    m.push(tab[i][0]);
    c.push(tab[i][1]);
  }
  return { m, c, n: tab.length };
}

const PREP: Record<string, DragTable> = {
  G1: prep(G1_DRAG),
  G7: prep(G7_DRAG),
};

/** Cd at a Mach number: binary search, then linear; clamped to the ends. */
function cdAt(p: DragTable, mach: number): number {
  const { m, c } = p;
  let lo = 0;
  let hi = p.n - 1;
  if (mach <= m[0]) return c[0];
  if (mach >= m[hi]) return c[hi];
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (m[mid] > mach) hi = mid;
    else lo = mid;
  }
  return c[lo] + ((c[hi] - c[lo]) * (mach - m[lo])) / (m[hi] - m[lo]);
}

/** Cd of model "G1" or "G7" at a Mach number (NaN for another model). */
export function dragCd(model: string | null | undefined, mach: number): number {
  const p = PREP[String(model || "G1").toUpperCase()];
  return p ? cdAt(p, mach) : Number.NaN;
}

const isNum = (x: unknown): x is number =>
  typeof x === "number" && Number.isFinite(x);

/** A number from x, or d when x is missing or not a finite number. */
function num(x: unknown, d: number): number {
  const y = typeof x === "string" && x !== "" ? +x : x;
  return isNum(y) ? y : d;
}

export interface Air {
  /** kg/m^3 */
  rho: number;
  /** speed of sound, m/s */
  a: number;
  /** temperature used, F */
  tempF: number;
  /** station pressure used, inHg */
  pInHg: number;
}

/**
 * Air density and speed of sound at the firing point (ICAO standard
 * atmosphere, troposphere, dry air). altFt: altitude in feet (default 0,
 * limited to -2,000 .. 36,000 ft). tempF: the air temperature; left out, the
 * standard temperature for that altitude (59 F at sea level).
 *   Tstd = 288.15 K - 0.0065 K/m * h
 *   P    = 29.92 inHg * (Tstd / 288.15 K) ^ 5.25588
 *   rho  = 1.2250 kg/m^3 * (P / 29.92 inHg) * (288.15 K / T)
 *   a    = sqrt(1.4 * 287.053 * T)  (340.3 m/s = 1116.5 fps at 59 F)
 */
export function atmosphere(opt?: { altFt?: unknown; tempF?: unknown }): Air {
  const K = BAL;
  const o = opt || {};
  const altFt = Math.max(-2000, Math.min(36000, num(o.altFt, 0)));
  const tStd = K.T0 - K.LAPSE * altFt * K.FT;
  const tF = num(o.tempF, Number.NaN);
  let tK = isNum(tF) ? (tF - 32) / 1.8 + 273.15 : tStd;
  if (tK < 150) tK = 150; // guard against nonsense input (-190 F)
  const pr = (tStd / K.T0) ** K.PEXP;
  const rho = (K.RHO0 * pr * K.T0) / tK;
  return {
    rho,
    a: Math.sqrt(K.GR * tK),
    tempF: (tK - 273.15) * 1.8 + 32,
    pInHg: K.P0 * pr,
  };
}

/** Integration state: horizontal and vertical speed (m/s), height (m), time (s). */
interface State {
  vx: number;
  vy: number;
  y: number;
  t: number;
}

interface Engine {
  p: DragTable;
  /** (pi/8) * rho / BC_SI */
  kd: number;
  /** 1 / speed of sound */
  ia: number;
  g: number;
  /** muzzle speed, m/s */
  v0: number;
  /** sight height, m */
  h: number;
  /** sight height, in */
  hIn: number;
  vmin: number;
  s: State;
  /** RK4 steps per yard */
  nsub: number;
  /** step length, m */
  hx: number;
}

/**
 * Drag term q = (pi/8) * rho * Cd(Mach) * v / BC_SI, so the drag
 * deceleration is q * v, with components -q * vx and -q * vy.
 */
function dragQ(e: Engine, vx: number, vy: number): number {
  const v = Math.sqrt(vx * vx + vy * vy);
  return e.kd * cdAt(e.p, v * e.ia) * v;
}

/**
 * One RK4 step of hx metres in horizontal distance:
 * d(vx)/dx = -q, d(vy)/dx = (-q*vy - g)/vx, dy/dx = vy/vx, dt/dx = 1/vx.
 * False when the bullet has effectively stopped or falls steeply.
 */
function step(e: Engine, s: State, hx: number): boolean {
  const g = e.g;
  const hh = 0.5 * hx;
  const vx = s.vx;
  const vy = s.vy;
  let q = dragQ(e, vx, vy);
  const ax1 = -q;
  const ay1 = (-q * vy - g) / vx;
  const vx2 = vx + hh * ax1;
  const vy2 = vy + hh * ay1;
  if (!(vx2 > 0)) return false;
  q = dragQ(e, vx2, vy2);
  const ax2 = -q;
  const ay2 = (-q * vy2 - g) / vx2;
  const vx3 = vx + hh * ax2;
  const vy3 = vy + hh * ay2;
  if (!(vx3 > 0)) return false;
  q = dragQ(e, vx3, vy3);
  const ax3 = -q;
  const ay3 = (-q * vy3 - g) / vx3;
  const vx4 = vx + hx * ax3;
  const vy4 = vy + hx * ay3;
  if (!(vx4 > 0)) return false;
  q = dragQ(e, vx4, vy4);
  const ax4 = -q;
  const ay4 = (-q * vy4 - g) / vx4;
  s.y += (hx / 6) * (vy / vx + (2 * vy2) / vx2 + (2 * vy3) / vx3 + vy4 / vx4);
  s.t += (hx / 6) * (1 / vx + 2 / vx2 + 2 / vx3 + 1 / vx4);
  s.vx = vx + (hx / 6) * (ax1 + 2 * ax2 + 2 * ax3 + ax4);
  s.vy = vy + (hx / 6) * (ay1 + 2 * ay2 + 2 * ay3 + ay4);
  return s.vx > e.vmin && s.vy > -4 * s.vx;
}

/** Back at the muzzle, launch angle ang (rad, above the line of sight). */
function start(e: Engine, s: State, ang: number): void {
  s.vx = e.v0 * Math.cos(ang);
  s.vy = e.v0 * Math.sin(ang);
  s.y = -e.h;
  s.t = 0;
}

/** Path height (m, from the line of sight) at xEnd m for launch angle ang; NaN when the bullet cannot get there. */
function heightAt(e: Engine, ang: number, xEnd: number): number {
  const s = e.s;
  const hx = e.hx;
  const n = Math.floor(xEnd / hx + 1e-9);
  start(e, s, ang);
  for (let i = 0; i < n; i++) {
    if (!step(e, s, hx)) return Number.NaN;
  }
  const rest = xEnd - n * hx;
  if (rest > 1e-12 && !step(e, s, rest)) return Number.NaN;
  return s.y;
}

/** Golden-section search for the angle between a and b giving the highest path at zM (NaN counts as -Infinity). */
function peak(
  e: Engine,
  a0: number,
  b0: number,
  zM: number
): { a: number; f: number } {
  const r = 0.6180339887498949;
  let a = a0;
  let b = b0;
  let c = b - r * (b - a);
  let d = a + r * (b - a);
  let fc = heightAt(e, c, zM);
  let fd = heightAt(e, d, zM);
  if (Number.isNaN(fc)) fc = Number.NEGATIVE_INFINITY;
  if (Number.isNaN(fd)) fd = Number.NEGATIVE_INFINITY;
  for (let i = 0; i < 60 && b - a > 1e-10; i++) {
    if (fc >= fd) {
      b = d;
      d = c;
      fd = fc;
      c = b - r * (b - a);
      fc = heightAt(e, c, zM);
      if (Number.isNaN(fc)) fc = Number.NEGATIVE_INFINITY;
    } else {
      a = c;
      c = d;
      fc = fd;
      d = a + r * (b - a);
      fd = heightAt(e, d, zM);
      if (Number.isNaN(fd)) fd = Number.NEGATIVE_INFINITY;
    }
  }
  return fc >= fd ? { a: c, f: fc } : { a: d, f: fd };
}

/** Low launch angle (rad) that puts the path on the line of sight at zM m; NaN when it never gets that high. */
function zeroAngle(e: Engine, zM: number): number {
  const maxA = Math.PI / 4;
  let side = 0;
  // Where the bore line crosses the line of sight at zM the bullet is always
  // below it (gravity only bends the path down), so this is a safe low end.
  let lo = Math.atan2(e.h, zM);
  let flo = heightAt(e, lo, zM);
  if (!(flo < 0)) return flo === 0 ? lo : Number.NaN;
  // First guess: tilt the bore up by the drop at zM.
  let hi = Math.min(lo - flo / zM, maxA);
  let fhi = heightAt(e, hi, zM);
  let pa = lo;
  let pf = flo;
  let da = hi - lo;
  // Walk up (doubling the step) until the path at zM is above the line of sight.
  for (let it = 0; !(fhi >= 0); it++) {
    if (Number.isNaN(fhi) || fhi <= flo) {
      // the height at zM stopped rising: find its maximum between pa and hi
      const pk = peak(e, pa, hi, zM);
      if (!(pk.f >= 0)) return Number.NaN;
      lo = pa;
      flo = pf;
      hi = pk.a;
      fhi = pk.f;
      break;
    }
    if (hi >= maxA || it > 40) return Number.NaN;
    pa = lo;
    pf = flo;
    lo = hi;
    flo = fhi;
    da *= 2;
    hi = Math.min(lo + da, maxA);
    fhi = heightAt(e, hi, zM);
  }
  if (fhi === 0) return hi;
  // Illinois (modified regula falsi) between lo (below) and hi (above).
  let am = hi;
  for (let it = 0; it < 100; it++) {
    am = (lo * fhi - hi * flo) / (fhi - flo);
    if (!(am > lo && am < hi)) am = 0.5 * (lo + hi);
    const fm = heightAt(e, am, zM);
    if (Number.isNaN(fm)) return Number.NaN;
    if (Math.abs(fm) < 1e-10) break;
    if (fm < 0) {
      lo = am;
      flo = fm;
      if (side === -1) fhi *= 0.5;
      side = -1;
    } else {
      hi = am;
      fhi = fm;
      if (side === 1) flo *= 0.5;
      side = 1;
    }
    if (hi - lo < 1e-15) break;
  }
  return am;
}

/** Per-yard track: y in, dy in/yd, v fps, t s, dt s/yd; n = last whole yard reached. */
export interface Track {
  y: number[];
  dy: number[];
  v: number[];
  t: number[];
  dt: number[];
  n: number;
  /** The bullet stopped before the distance asked for. */
  stopped: boolean;
  v0: number;
  wind: number;
  wGr: number;
}

function node(tr: Track, s: State): void {
  const K = BAL;
  tr.y.push(s.y / K.IN);
  tr.dy.push((s.vy / s.vx) * 36);
  tr.v.push(Math.sqrt(s.vx * s.vx + s.vy * s.vy) / K.FT);
  tr.t.push(s.t);
  tr.dt.push(K.YD / s.vx);
}

/**
 * Integrate at launch angle ang, keeping a node at every whole yard: at least
 * to needYd, then on until the path comes back down through the line of sight
 * (far zero), never past capYd or after the bullet stops.
 */
function run(e: Engine, ang: number, needYd: number, capYd: number): Track {
  const s = e.s;
  const n = e.nsub;
  const hx = e.hx;
  let i = 0;
  let ok = true;
  let down = false;
  const tr: Track = {
    y: [],
    dy: [],
    v: [],
    t: [],
    dt: [],
    n: 0,
    stopped: false,
    v0: 0,
    wind: 0,
    wGr: 0,
  };
  start(e, s, ang);
  node(tr, s);
  tr.y[0] = -e.hIn; // exact sight height at the muzzle
  while (i < capYd && (i < needYd || !down)) {
    for (let k = 0; k < n; k++) {
      if (!step(e, s, hx)) {
        ok = false;
        break;
      }
    }
    if (!ok) break;
    i++;
    node(tr, s);
    if (tr.y[i - 1] > 0 && tr.y[i] <= 0) down = true;
  }
  tr.n = i;
  tr.stopped = !ok;
  return tr;
}

/** Cubic Hermite on a unit interval: values a, b and slopes da, db at u = 0 and 1. */
function herm(a: number, da: number, b: number, db: number, u: number) {
  const u2 = u * u;
  const u3 = u2 * u;
  return (
    (2 * u3 - 3 * u2 + 1) * a +
    (u3 - 2 * u2 + u) * da +
    (3 * u2 - 2 * u3) * b +
    (u3 - u2) * db
  );
}

/** Path height (in) on the track at x yards. */
function trackY(tr: Track, x: number): number {
  let i = Math.min(Math.floor(x), tr.n - 1);
  if (i < 0) i = 0;
  if (tr.n === 0) return tr.y[0];
  return herm(tr.y[i], tr.dy[i], tr.y[i + 1], tr.dy[i + 1], x - i);
}

/** One line of the card. */
export interface TrajectoryRow {
  /** yards */
  x: number;
  /** inches, + above the line of sight */
  y: number;
  /** fps */
  v: number;
  /** ft-lbf */
  e: number;
  /** seconds */
  t: number;
  /** inches, + downwind */
  w: number;
  /** hold in MOA, + = hold over */
  moa: number;
  /** hold in mrad, + = hold over */
  mil: number;
}

function rowAt(tr: Track, x: number): TrajectoryRow | null {
  const K = BAL;
  let i: number;
  let u: number;
  let y: number;
  let v: number;
  let t: number;
  if (!tr || !(x >= 0) || x > tr.n + 1e-9) return null;
  if (tr.n === 0) {
    i = 0;
    u = 0;
  } else {
    i = Math.min(Math.floor(x), tr.n - 1);
    u = x - i;
  }
  if (u === 0) {
    y = tr.y[i];
    v = tr.v[i];
    t = tr.t[i];
  } else {
    y = herm(tr.y[i], tr.dy[i], tr.y[i + 1], tr.dy[i + 1], u);
    t = herm(tr.t[i], tr.dt[i], tr.t[i + 1], tr.dt[i + 1], u);
    v = tr.v[i] + (tr.v[i + 1] - tr.v[i]) * u;
  }
  if (Math.abs(y) < 1e-6) y = 0; // clean numerical noise at the zero
  const w = x > 0 ? tr.wind * K.MPH_INS * (t - (x * 3) / tr.v0) : 0;
  const ang = x > 0 ? Math.atan2(-y, x * 36) : 0;
  return {
    x,
    y,
    v,
    e: tr.wGr > 0 ? (tr.wGr * K.KG_GR * (v * K.FT) ** 2) / 2 / K.J_FTLB : 0,
    t,
    w,
    moa: ang * K.MOA,
    mil: ang * 1000,
  };
}

/** Where the track crosses the line of sight inside [i, i + 1] (yards). */
function cross(tr: Track, i: number): number {
  let a = i;
  let b = i + 1;
  let fa = tr.y[i];
  for (let k = 0; k < 50; k++) {
    const m = 0.5 * (a + b);
    const fm = trackY(tr, m);
    if (fm < 0 === fa < 0) {
      a = m;
      fa = fm;
    } else {
      b = m;
    }
  }
  return 0.5 * (a + b);
}

export interface SolveOptions {
  /** muzzle speed, fps */
  v0: unknown;
  /** ballistic coefficient, lb/in^2 */
  bc: unknown;
  /** "G1" (default) or "G7" */
  model?: string;
  /** bullet weight, grains (energy is 0 without it) */
  wGr?: unknown;
  /** sight height, in (default 1.5) */
  h?: unknown;
  /** zero distance, yd */
  zero: unknown;
  /** last row, yd (default 600) */
  maxX?: unknown;
  /** row spacing, yd (default 25) */
  step?: unknown;
  altFt?: unknown;
  /** default: the standard temperature for altFt (59 F at sea level) */
  tempF?: unknown;
  /** full-value crosswind, mph (default 0) */
  windMph?: unknown;
  /** extra rows, yd (also past maxX) */
  xs?: unknown[];
  /** RK4 sub-steps per yard (default 1; accuracy tests only) */
  sub?: unknown;
}

export interface Solution {
  ok: boolean;
  /** Why it failed; only meaningful when ok is false. */
  err: string;
  /** Launch angle of the bore above the line of sight, radians. */
  angle: number;
  /** First upward crossing of the line of sight (yd), or null. */
  near: number | null;
  /** First downward crossing (yd), or null; one of the two is the zero. */
  far: number | null;
  /** Highest point above the line of sight. */
  apex: { x: number; y: number } | null;
  /** 0, every step, maxX and xs, by distance; they stop early if the bullet slows below 49 fps. */
  rows: TrajectoryRow[];
  atm?: Air;
  trk?: Track;
}

/** Solve a trajectory for the card. */
export function solveTrajectory(opt: SolveOptions): Solution {
  const K = BAL;
  const o = opt || ({} as SolveOptions);
  const v0 = num(o.v0, Number.NaN);
  const bc = num(o.bc, Number.NaN);
  const zero = num(o.zero, Number.NaN);
  const model = String(o.model || "G1").toUpperCase();
  const hIn = num(o.h, 1.5);
  const wGr = num(o.wGr, 0);
  let maxX = num(o.maxX, 600);
  let stepYd = num(o.step, 25);
  const wind = num(o.windMph, 0);
  let sub = Math.floor(num(o.sub, 1));
  const fail: Solution = {
    ok: false,
    err: "",
    angle: Number.NaN,
    near: null,
    far: null,
    apex: null,
    rows: [],
  };
  const marks: number[] = [];
  const rows: TrajectoryRow[] = [];
  const xs = o.xs;
  let near: number | null = null;
  let far: number | null = null;
  if (!(v0 > 0)) {
    fail.err = "Muzzle velocity must be a positive number (fps).";
    return fail;
  }
  if (!(bc > 0)) {
    fail.err = "Ballistic coefficient must be a positive number.";
    return fail;
  }
  if (!PREP[model]) {
    fail.err = "Drag model must be G1 or G7.";
    return fail;
  }
  if (!(zero > 0) || zero > K.MAXYD) {
    fail.err = `Zero distance must be between 0 and ${K.MAXYD} yd.`;
    return fail;
  }
  if (!(maxX > 0)) maxX = 600;
  if (maxX > K.MAXYD) maxX = K.MAXYD;
  if (!(stepYd > 0)) stepYd = 25;
  if (maxX / stepYd > 5000) stepYd = maxX / 5000;
  if (!(sub >= 1)) sub = 1;

  const atm = atmosphere({ altFt: o.altFt, tempF: o.tempF });
  const e: Engine = {
    p: PREP[model],
    kd: ((Math.PI / 8) * atm.rho) / (bc * K.BC_SI),
    ia: 1 / atm.a,
    g: K.G,
    v0: v0 * K.FT,
    h: hIn * K.IN,
    hIn,
    vmin: K.VMIN,
    s: { vx: 0, vy: 0, y: 0, t: 0 },
    nsub: 1,
    hx: K.YD,
  };
  // Shorter steps only for extreme drag (very low BC): keep each step well
  // under 1/20 of the distance over which drag halves the speed.
  sub = Math.max(sub, Math.ceil(20 * K.YD * e.kd * 0.7));
  e.nsub = sub;
  e.hx = K.YD / sub;

  const ang = zeroAngle(e, zero * K.YD);
  if (!isNum(ang)) {
    fail.err = `The bullet cannot reach ${zero} yd above the line of sight; zero closer or check velocity and BC.`;
    return fail;
  }

  // distances wanted in the rows: 0, every step to maxX, maxX itself, and xs
  marks.push(0);
  for (let i = 1; i * stepYd < maxX - 1e-9; i++) marks.push(i * stepYd);
  marks.push(maxX);
  if (xs?.length) {
    for (let i = 0; i < xs.length; i++) {
      const x = num(xs[i], Number.NaN);
      if (x >= 0 && x <= K.MAXYD) marks.push(x);
    }
  }
  marks.sort((a, b) => a - b);
  const need = Math.max(
    Math.ceil(marks[marks.length - 1] - 1e-9),
    Math.ceil(zero - 1e-9),
    1
  );

  const tr = run(e, ang, need, K.MAXYD);
  tr.v0 = v0;
  tr.wind = wind;
  tr.wGr = wGr;

  for (let i = 0; i < marks.length; i++) {
    if (i > 0 && marks[i] - marks[i - 1] < 1e-9) continue;
    const r = rowAt(tr, marks[i]);
    if (r) rows.push(r);
  }

  // line-of-sight crossings: near = first upward one, far = first downward one
  if (tr.y[0] === 0) near = 0;
  for (let i = 0; i < tr.n; i++) {
    if (near === null && tr.y[0] < 0 && tr.y[i] < 0 && tr.y[i + 1] >= 0)
      near = cross(tr, i);
    if (tr.y[i] > 0 && tr.y[i + 1] <= 0) {
      far = cross(tr, i);
      break;
    }
  }

  // apex: where the path slope changes from up to down
  let apex = { x: 0, y: tr.y[0] };
  if (tr.dy[0] > 0) {
    apex = { x: tr.n, y: tr.y[tr.n] };
    for (let j = 0; j < tr.n; j++) {
      if (tr.dy[j] > 0 && tr.dy[j + 1] <= 0) {
        const dmin = j + tr.dy[j] / (tr.dy[j] - tr.dy[j + 1]);
        apex = { x: dmin, y: trackY(tr, dmin) };
        break;
      }
    }
  }

  return { ok: true, err: "", angle: ang, near, far, apex, rows, atm, trk: tr };
}

/**
 * The row at any distance x (yards), for drawing a smooth chart: from the
 * per-yard track when there is one, else linear between rows. Null outside
 * the data.
 */
export function trajectoryAt(
  sol: Solution | null | undefined,
  x: number
): TrajectoryRow | null {
  if (!sol || !sol.ok || !(x >= 0)) return null;
  if (sol.trk) return rowAt(sol.trk, x);
  const rows = sol.rows;
  if (!rows || !rows.length || x > rows[rows.length - 1].x) return null;
  let i = 1;
  while (i < rows.length && rows[i].x < x) i++;
  if (i >= rows.length) return rows[rows.length - 1];
  const a = rows[i - 1];
  const b = rows[i];
  const u = b.x > a.x ? (x - a.x) / (b.x - a.x) : 0;
  const out = { ...a };
  for (const k of Object.keys(a) as (keyof TrajectoryRow)[])
    out[k] = a[k] + (b[k] - a[k]) * u;
  out.x = x;
  return out;
}
