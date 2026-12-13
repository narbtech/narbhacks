/* ==========================================================================
   GSX Ballistics - small point-mass exterior ballistics engine (G1 / G7).
   Plain ES5, no dependencies. Every top-level name starts with gsxBal or GSX_BAL_.

   Model (SI inside; yards, inches, fps, grains outside):
   - Drag deceleration  a = (pi/8) * rho * Cd(Mach) * v^2 / BC_SI,
     BC_SI = BC (lb/in^2) * 703.0696 kg/m^2 (the standard projectile is 1 lb, 1 in).
   - Cd(Mach) from the standard G1 or G7 table, linear interpolation in Mach.
   - Gravity 9.80665 m/s^2, flat fire, horizontal line of sight. No spin drift,
     Coriolis or aerodynamic jump.
   - Integration: classic 4th-order Runge-Kutta with horizontal distance as the
     independent variable (horizontal speed is always positive in flat fire),
     1 yard steps by default. A node is kept at every whole yard; values between
     nodes use cubic Hermite interpolation (path and time) or linear (speed).
   - Wind: lag-time rule, drift = W * (t - x / v0), full-value crosswind.

   Public API
     gsxBalAtmos(opt)          -> { rho, a, tempF, pInHg }
     gsxBalSolve(opt)          -> { ok, err, angle, near, far, apex, rows, ... }
     gsxBalAt(sol, x)          -> row at any distance x (yards), or null
     gsxBalVel(v0, dIn, kPerIn)-> v0 + dIn * kPerIn
     gsxBalCd(model, mach)     -> drag coefficient from GSX_BAL_G1 / GSX_BAL_G7
     GSX_BAL_G1, GSX_BAL_G7    -> drag tables, [[Mach, Cd], ...]
   ========================================================================== */

// Standard G1 drag function, [Mach, Cd] pairs (79 points).
// Source: py-ballisticcalc (open-source point-mass solver, LGPL-3.0), TableG1 in
//   py_ballisticcalc/drag_tables.py
//   https://github.com/o-murphy/py-ballisticcalc/blob/master/py_ballisticcalc/drag_tables.py
//   Copied number for number from release 3.1.1 (PyPI) and checked identical to
//   GitHub master on 2026-12-08. This is the standard G1 drag function (US Army
//   Ballistic Research Laboratory lineage); py-ballisticcalc's README credits JBM
//   Ballistics' published C code as the basis of its point-mass model.
var GSX_BAL_G1 = [
  [0.00, 0.2629], [0.05, 0.2558], [0.10, 0.2487], [0.15, 0.2413], [0.20, 0.2344], [0.25, 0.2278],
  [0.30, 0.2214], [0.35, 0.2155], [0.40, 0.2104], [0.45, 0.2061], [0.50, 0.2032], [0.55, 0.2020],
  [0.60, 0.2034], [0.70, 0.2165], [0.725, 0.2230], [0.75, 0.2313], [0.775, 0.2417], [0.80, 0.2546],
  [0.825, 0.2706], [0.85, 0.2901], [0.875, 0.3136], [0.90, 0.3415], [0.925, 0.3734], [0.95, 0.4084],
  [0.975, 0.4448], [1.0, 0.4805], [1.025, 0.5136], [1.05, 0.5427], [1.075, 0.5677], [1.10, 0.5883],
  [1.125, 0.6053], [1.15, 0.6191], [1.20, 0.6393], [1.25, 0.6518], [1.30, 0.6589], [1.35, 0.6621],
  [1.40, 0.6625], [1.45, 0.6607], [1.50, 0.6573], [1.55, 0.6528], [1.60, 0.6474], [1.65, 0.6413],
  [1.70, 0.6347], [1.75, 0.6280], [1.80, 0.6210], [1.85, 0.6141], [1.90, 0.6072], [1.95, 0.6003],
  [2.00, 0.5934], [2.05, 0.5867], [2.10, 0.5804], [2.15, 0.5743], [2.20, 0.5685], [2.25, 0.5630],
  [2.30, 0.5577], [2.35, 0.5527], [2.40, 0.5481], [2.45, 0.5438], [2.50, 0.5397], [2.60, 0.5325],
  [2.70, 0.5264], [2.80, 0.5211], [2.90, 0.5168], [3.00, 0.5133], [3.10, 0.5105], [3.20, 0.5084],
  [3.30, 0.5067], [3.40, 0.5054], [3.50, 0.5040], [3.60, 0.5030], [3.70, 0.5022], [3.80, 0.5016],
  [3.90, 0.5010], [4.00, 0.5006], [4.20, 0.4998], [4.40, 0.4995], [4.60, 0.4992], [4.80, 0.4990],
  [5.00, 0.4988]
];

// Standard G7 drag function, [Mach, Cd] pairs (84 points).
// Source: py-ballisticcalc (open-source point-mass solver, LGPL-3.0), TableG7 in
//   py_ballisticcalc/drag_tables.py
//   https://github.com/o-murphy/py-ballisticcalc/blob/master/py_ballisticcalc/drag_tables.py
//   Copied number for number from release 3.1.1 (PyPI) and checked identical to
//   GitHub master on 2026-12-08.
var GSX_BAL_G7 = [
  [0.00, 0.1198], [0.05, 0.1197], [0.10, 0.1196], [0.15, 0.1194], [0.20, 0.1193], [0.25, 0.1194],
  [0.30, 0.1194], [0.35, 0.1194], [0.40, 0.1193], [0.45, 0.1193], [0.50, 0.1194], [0.55, 0.1193],
  [0.60, 0.1194], [0.65, 0.1197], [0.70, 0.1202], [0.725, 0.1207], [0.75, 0.1215], [0.775, 0.1226],
  [0.80, 0.1242], [0.825, 0.1266], [0.85, 0.1306], [0.875, 0.1368], [0.90, 0.1464], [0.925, 0.1660],
  [0.95, 0.2054], [0.975, 0.2993], [1.0, 0.3803], [1.025, 0.4015], [1.05, 0.4043], [1.075, 0.4034],
  [1.10, 0.4014], [1.125, 0.3987], [1.15, 0.3955], [1.20, 0.3884], [1.25, 0.3810], [1.30, 0.3732],
  [1.35, 0.3657], [1.40, 0.3580], [1.50, 0.3440], [1.55, 0.3376], [1.60, 0.3315], [1.65, 0.3260],
  [1.70, 0.3209], [1.75, 0.3160], [1.80, 0.3117], [1.85, 0.3078], [1.90, 0.3042], [1.95, 0.3010],
  [2.00, 0.2980], [2.05, 0.2951], [2.10, 0.2922], [2.15, 0.2892], [2.20, 0.2864], [2.25, 0.2835],
  [2.30, 0.2807], [2.35, 0.2779], [2.40, 0.2752], [2.45, 0.2725], [2.50, 0.2697], [2.55, 0.2670],
  [2.60, 0.2643], [2.65, 0.2615], [2.70, 0.2588], [2.75, 0.2561], [2.80, 0.2533], [2.85, 0.2506],
  [2.90, 0.2479], [2.95, 0.2451], [3.00, 0.2424], [3.10, 0.2368], [3.20, 0.2313], [3.30, 0.2258],
  [3.40, 0.2205], [3.50, 0.2154], [3.60, 0.2106], [3.70, 0.2060], [3.80, 0.2017], [3.90, 0.1975],
  [4.00, 0.1935], [4.20, 0.1861], [4.40, 0.1793], [4.60, 0.1730], [4.80, 0.1672], [5.00, 0.1618]
];

// Unit and physical constants.
var GSX_BAL_K = {
  YD: 0.9144,             // m per yard
  IN: 0.0254,             // m per inch
  FT: 0.3048,             // m per foot
  G: 9.80665,             // standard gravity, m/s^2
  BC_SI: 703.0696,        // kg/m^2 per lb/in^2 (1 lb / 1 in^2)
  RHO0: 1.2250,           // ICAO sea-level air density, kg/m^3 (59 F, 29.92 inHg, dry)
  T0: 288.15,             // ICAO sea-level temperature, K (59 F)
  P0: 29.92,              // ICAO sea-level pressure, inHg
  LAPSE: 0.0065,          // ICAO temperature lapse rate, K/m
  PEXP: 5.25588,          // barometric exponent g*M/(R*L)
  GR: 401.874,            // gamma * R for dry air (1.4 * 287.053), J/(kg K)
  MPH_INS: 17.6,          // inches per second per mph
  KG_GR: 6.479891e-5,     // kg per grain
  J_FTLB: 1.3558179483,   // joules per ft-lbf
  MOA: 10800 / Math.PI,   // MOA per radian
  VMIN: 15,               // m/s: below this horizontal speed the bullet is treated as stopped
  MAXYD: 5000             // longest distance (yards) the solver will track
};

// Split a [[Mach, Cd], ...] table into parallel arrays for fast lookup.
function gsxBalPrep(tab) {
  var m = [], c = [], i;
  for (i = 0; i < tab.length; i++) {
    m.push(tab[i][0]);
    c.push(tab[i][1]);
  }
  return { m: m, c: c, n: tab.length };
}

// Prepared drag tables by model name.
var GSX_BAL_PREP = { G1: gsxBalPrep(GSX_BAL_G1), G7: gsxBalPrep(GSX_BAL_G7) };

// Cd at a Mach number from a prepared table: binary search, then linear interpolation.
// Values outside the table are clamped to the end points.
function gsxBalCdT(p, mach) {
  var m = p.m, c = p.c, lo = 0, hi = p.n - 1, mid;
  if (mach <= m[0]) return c[0];
  if (mach >= m[hi]) return c[hi];
  while (hi - lo > 1) {
    mid = (lo + hi) >> 1;
    if (m[mid] > mach) hi = mid; else lo = mid;
  }
  return c[lo] + (c[hi] - c[lo]) * (mach - m[lo]) / (m[hi] - m[lo]);
}

// Public: Cd for model "G1" or "G7" at a Mach number.
function gsxBalCd(model, mach) {
  var p = GSX_BAL_PREP[String(model || "G1").toUpperCase()];
  return p ? gsxBalCdT(p, mach) : NaN;
}

// True for a finite number.
function gsxBalIsNum(x) {
  return typeof x === "number" && isFinite(x);
}

// Number from x, or the default d when x is missing or not a finite number.
function gsxBalNum(x, d) {
  if (typeof x === "string" && x !== "") x = +x;
  return gsxBalIsNum(x) ? x : d;
}

// Air density and speed of sound at the firing point.
//   opt.altFt: altitude above sea level in feet (default 0).
//   opt.tempF: actual air temperature in F; if omitted, the ICAO standard
//              temperature for that altitude is used (59 F at sea level).
// Formulas (ICAO standard atmosphere, troposphere, dry air):
//   Tstd = 288.15 K - 0.0065 K/m * h                        (standard lapse rate)
//   P    = 29.92 inHg * (Tstd / 288.15 K) ^ 5.25588          (pressure from altitude)
//   T    = tempF converted to K, or Tstd
//   rho  = 1.2250 kg/m^3 * (P / 29.92 inHg) * (288.15 K / T) (ideal gas, scaled from sea level)
//   a    = sqrt(1.4 * 287.053 * T) = 20.0468 * sqrt(T) m/s   (340.3 m/s = 1116.5 fps at 59 F)
// Altitude is limited to -2,000 .. 36,000 ft (where the lapse-rate formula holds).
function gsxBalAtmos(opt) {
  var K = GSX_BAL_K, o = opt || {};
  var altFt = Math.max(-2000, Math.min(36000, gsxBalNum(o.altFt, 0)));
  var tStd = K.T0 - K.LAPSE * altFt * K.FT;
  var tF = gsxBalNum(o.tempF, NaN);
  var tK = gsxBalIsNum(tF) ? (tF - 32) / 1.8 + 273.15 : tStd;
  var pr, rho;
  if (tK < 150) tK = 150; // guard against nonsense input (-190 F)
  pr = Math.pow(tStd / K.T0, K.PEXP);
  rho = K.RHO0 * pr * K.T0 / tK;
  return {
    rho: rho,                         // kg/m^3
    a: Math.sqrt(K.GR * tK),          // m/s
    tempF: (tK - 273.15) * 1.8 + 32,  // temperature used, F
    pInHg: K.P0 * pr                  // station pressure used, inHg
  };
}

// Drag term q = (pi/8) * rho * Cd(Mach) * v / BC_SI, so that the drag
// deceleration is q * v and its components are -q * vx and -q * vy.
function gsxBalQ(e, vx, vy) {
  var v = Math.sqrt(vx * vx + vy * vy);
  return e.kd * gsxBalCdT(e.p, v * e.ia) * v;
}

// One RK4 step of length hx (m) in horizontal distance. State s = { vx, vy, y, t }.
// d(vx)/dx = -q,  d(vy)/dx = (-q*vy - g)/vx,  dy/dx = vy/vx,  dt/dx = 1/vx.
// Returns false when the bullet has effectively stopped or is falling steeply.
function gsxBalStep(e, s, hx) {
  var g = e.g, hh = 0.5 * hx, vx = s.vx, vy = s.vy;
  var q, ax1, ay1, ax2, ay2, ax3, ay3, ax4, ay4, vx2, vy2, vx3, vy3, vx4, vy4;
  q = gsxBalQ(e, vx, vy);
  ax1 = -q; ay1 = (-q * vy - g) / vx;
  vx2 = vx + hh * ax1; vy2 = vy + hh * ay1;
  if (!(vx2 > 0)) return false;
  q = gsxBalQ(e, vx2, vy2);
  ax2 = -q; ay2 = (-q * vy2 - g) / vx2;
  vx3 = vx + hh * ax2; vy3 = vy + hh * ay2;
  if (!(vx3 > 0)) return false;
  q = gsxBalQ(e, vx3, vy3);
  ax3 = -q; ay3 = (-q * vy3 - g) / vx3;
  vx4 = vx + hx * ax3; vy4 = vy + hx * ay3;
  if (!(vx4 > 0)) return false;
  q = gsxBalQ(e, vx4, vy4);
  ax4 = -q; ay4 = (-q * vy4 - g) / vx4;
  s.y += hx / 6 * (vy / vx + 2 * vy2 / vx2 + 2 * vy3 / vx3 + vy4 / vx4);
  s.t += hx / 6 * (1 / vx + 2 / vx2 + 2 / vx3 + 1 / vx4);
  s.vx = vx + hx / 6 * (ax1 + 2 * ax2 + 2 * ax3 + ax4);
  s.vy = vy + hx / 6 * (ay1 + 2 * ay2 + 2 * ay3 + ay4);
  return s.vx > e.vmin && s.vy > -4 * s.vx;
}

// Reset the state to the muzzle for launch angle ang (rad, relative to the line of sight).
function gsxBalStart(e, s, ang) {
  s.vx = e.v0 * Math.cos(ang);
  s.vy = e.v0 * Math.sin(ang);
  s.y = -e.h;
  s.t = 0;
}

// Path height (m, relative to the line of sight) at distance xEnd (m) for launch
// angle ang. NaN if the bullet cannot get that far.
function gsxBalHeightAt(e, ang, xEnd) {
  var s = e.s, hx = e.hx, n = Math.floor(xEnd / hx + 1e-9), i, rest;
  gsxBalStart(e, s, ang);
  for (i = 0; i < n; i++) {
    if (!gsxBalStep(e, s, hx)) return NaN;
  }
  rest = xEnd - n * hx;
  if (rest > 1e-12 && !gsxBalStep(e, s, rest)) return NaN;
  return s.y;
}

// Golden-section search for the launch angle giving the highest path at distance zM,
// between angles a and b. NaN heights count as -Infinity. Returns { a, f }.
function gsxBalPeak(e, a, b, zM) {
  var r = 0.6180339887498949, c = b - r * (b - a), d = a + r * (b - a);
  var fc = gsxBalHeightAt(e, c, zM), fd = gsxBalHeightAt(e, d, zM), i;
  if (isNaN(fc)) fc = -Infinity;
  if (isNaN(fd)) fd = -Infinity;
  for (i = 0; i < 60 && b - a > 1e-10; i++) {
    if (fc >= fd) {
      b = d; d = c; fd = fc; c = b - r * (b - a);
      fc = gsxBalHeightAt(e, c, zM);
      if (isNaN(fc)) fc = -Infinity;
    } else {
      a = c; c = d; fc = fd; d = a + r * (b - a);
      fd = gsxBalHeightAt(e, d, zM);
      if (isNaN(fd)) fd = -Infinity;
    }
  }
  return fc >= fd ? { a: c, f: fc } : { a: d, f: fd };
}

// Launch angle (rad) that puts the path on the line of sight at zM metres.
// Low-angle solution. NaN if the bullet can never reach zM above the line of sight.
function gsxBalZero(e, zM) {
  var maxA = Math.PI / 4, lo, flo, hi, fhi, pa, pf, da, am, fm, side = 0, it, pk;
  // At the angle where the bore line crosses the line of sight at zM the bullet is
  // always below it (gravity only bends the path down), so this is a safe low end.
  lo = Math.atan2(e.h, zM);
  flo = gsxBalHeightAt(e, lo, zM);
  if (!(flo < 0)) return flo === 0 ? lo : NaN;
  // First guess: tilt the bore up by the drop at zM.
  hi = Math.min(lo - flo / zM, maxA);
  fhi = gsxBalHeightAt(e, hi, zM);
  pa = lo; pf = flo; da = hi - lo;
  // Walk up (doubling the step) until the path at zM is above the line of sight.
  for (it = 0; !(fhi >= 0); it++) {
    if (isNaN(fhi) || fhi <= flo) {
      // Height at zM stopped rising: find its maximum between pa and hi.
      pk = gsxBalPeak(e, pa, hi, zM);
      if (!(pk.f >= 0)) return NaN;
      lo = pa; flo = pf; hi = pk.a; fhi = pk.f;
      break;
    }
    if (hi >= maxA || it > 40) return NaN;
    pa = lo; pf = flo; lo = hi; flo = fhi;
    da *= 2;
    hi = Math.min(lo + da, maxA);
    fhi = gsxBalHeightAt(e, hi, zM);
  }
  if (fhi === 0) return hi;
  // Illinois (modified regula falsi) between lo (below) and hi (above).
  am = hi;
  for (it = 0; it < 100; it++) {
    am = (lo * fhi - hi * flo) / (fhi - flo);
    if (!(am > lo && am < hi)) am = 0.5 * (lo + hi);
    fm = gsxBalHeightAt(e, am, zM);
    if (isNaN(fm)) return NaN;
    if (Math.abs(fm) < 1e-10) break;
    if (fm < 0) {
      lo = am; flo = fm;
      if (side === -1) fhi *= 0.5;
      side = -1;
    } else {
      hi = am; fhi = fm;
      if (side === 1) flo *= 0.5;
      side = 1;
    }
    if (hi - lo < 1e-15) break;
  }
  return am;
}

// Integrate at launch angle ang and keep a node at every whole yard.
// Runs to at least needYd, then on until the path has come back down through the
// line of sight (far zero), but never past capYd or after the bullet stops.
// Track units: y in inches, dy in in/yd, v in fps, t in s, dt in s/yd.
function gsxBalRun(e, ang, needYd, capYd) {
  var s = e.s, n = e.nsub, hx = e.hx, i = 0, k, ok = true, down = false;
  var tr = { y: [], dy: [], v: [], t: [], dt: [] };
  gsxBalStart(e, s, ang);
  gsxBalNode(tr, s);
  tr.y[0] = -e.hIn; // exact sight height at the muzzle
  while (i < capYd && (i < needYd || !down)) {
    for (k = 0; k < n; k++) {
      if (!gsxBalStep(e, s, hx)) { ok = false; break; }
    }
    if (!ok) break;
    i++;
    gsxBalNode(tr, s);
    if (tr.y[i - 1] > 0 && tr.y[i] <= 0) down = true;
  }
  tr.n = i;               // last node index = last whole yard reached
  tr.stopped = !ok;       // true if the bullet stopped before the requested distance
  return tr;
}

// Append the current state to the track.
function gsxBalNode(tr, s) {
  var K = GSX_BAL_K;
  tr.y.push(s.y / K.IN);
  tr.dy.push(s.vy / s.vx * 36);
  tr.v.push(Math.sqrt(s.vx * s.vx + s.vy * s.vy) / K.FT);
  tr.t.push(s.t);
  tr.dt.push(K.YD / s.vx);
}

// Cubic Hermite interpolation on a unit interval: values a, b and slopes da, db at u = 0 and 1.
function gsxBalHerm(a, da, b, db, u) {
  var u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * a + (u3 - 2 * u2 + u) * da + (3 * u2 - 2 * u3) * b + (u3 - u2) * db;
}

// Path height (inches) on the track at x yards.
function gsxBalTrackY(tr, x) {
  var i = Math.min(Math.floor(x), tr.n - 1);
  if (i < 0) i = 0;
  if (tr.n === 0) return tr.y[0];
  return gsxBalHerm(tr.y[i], tr.dy[i], tr.y[i + 1], tr.dy[i + 1], x - i);
}

// Full output row at x yards from a track, or null outside the track.
function gsxBalRowAt(tr, x) {
  var K = GSX_BAL_K, i, u, y, v, t, w, ang, row;
  if (!tr || !(x >= 0) || x > tr.n + 1e-9) return null;
  if (tr.n === 0) {
    i = 0; u = 0;
  } else {
    i = Math.min(Math.floor(x), tr.n - 1);
    u = x - i;
  }
  if (u === 0) {
    y = tr.y[i]; v = tr.v[i]; t = tr.t[i];
  } else {
    y = gsxBalHerm(tr.y[i], tr.dy[i], tr.y[i + 1], tr.dy[i + 1], u);
    t = gsxBalHerm(tr.t[i], tr.dt[i], tr.t[i + 1], tr.dt[i + 1], u);
    v = tr.v[i] + (tr.v[i + 1] - tr.v[i]) * u;
  }
  if (Math.abs(y) < 1e-6) y = 0; // clean numerical noise at the zero
  w = x > 0 ? tr.wind * K.MPH_INS * (t - x * 3 / tr.v0) : 0;
  ang = x > 0 ? Math.atan2(-y, x * 36) : 0;
  row = {
    x: x,                                                       // yards
    y: y,                                                       // inches, + above line of sight
    v: v,                                                       // fps
    e: tr.wGr > 0 ? tr.wGr * K.KG_GR * Math.pow(v * K.FT, 2) / 2 / K.J_FTLB : 0, // ft-lbf
    t: t,                                                       // seconds
    w: w,                                                       // inches, + downwind
    moa: ang * K.MOA,                                           // hold, + = hold over
    mil: ang * 1000                                             // hold in mrad, + = hold over
  };
  return row;
}

// Distance (yards) where the track crosses the line of sight inside [i, i + 1].
function gsxBalCross(tr, i) {
  var a = i, b = i + 1, fa = tr.y[i], m, fm, k;
  for (k = 0; k < 50; k++) {
    m = 0.5 * (a + b);
    fm = gsxBalTrackY(tr, m);
    if ((fm < 0) === (fa < 0)) { a = m; fa = fm; } else { b = m; }
  }
  return 0.5 * (a + b);
}

// Sort helper for numbers.
function gsxBalCmp(a, b) {
  return a - b;
}

// Solve a trajectory. opt:
//   v0 muzzle velocity (fps), bc (lb/in^2), model "G1" | "G7" (default G1),
//   wGr bullet weight (grains; energy is 0 without it), h sight height (in, default 1.5),
//   zero (yd), maxX (yd, default 600), step (yd, default 25), altFt (default 0),
//   tempF (default: ICAO standard for altFt, i.e. 59 F at sea level), windMph (default 0;
//   full-value crosswind), xs (extra yard marks; marks past maxX are included too),
//   sub (optional RK4 sub-steps per yard, default 1; only for accuracy tests).
// Returns { ok, err, angle, near, far, apex, rows, atm, trk }:
//   angle  launch angle of the bore above the line of sight, radians
//   near   first upward crossing of the line of sight (yd), null if none
//   far    first downward crossing (yd), null if none; one of the two is the zero
//   apex   { x: yd, y: in } highest point above the line of sight
//   rows   [ { x yd, y in (+ above line of sight), v fps, e ft-lbf, t s,
//            w in (drift in the direction the wind blows), moa, mil (hold, + = hold over) } ]
//          sorted by x: 0, every step, maxX, and xs. Rows stop early if the bullet
//          slows below 15 m/s (49 fps) first (trk.stopped is then true).
//   atm    air used, as returned by gsxBalAtmos
//   trk    per-yard track (trk.n = last yard) used by gsxBalAt
// When ok is false only err is meaningful (rows is empty, apex is null).
function gsxBalSolve(opt) {
  var K = GSX_BAL_K, o = opt || {};
  var v0 = gsxBalNum(o.v0, NaN), bc = gsxBalNum(o.bc, NaN), zero = gsxBalNum(o.zero, NaN);
  var model = String(o.model || "G1").toUpperCase();
  var hIn = gsxBalNum(o.h, 1.5), wGr = gsxBalNum(o.wGr, 0);
  var maxX = gsxBalNum(o.maxX, 600), step = gsxBalNum(o.step, 25);
  var wind = gsxBalNum(o.windMph, 0), sub = Math.floor(gsxBalNum(o.sub, 1));
  var fail = { ok: false, err: "", angle: NaN, near: null, far: null, apex: null, rows: [] };
  var atm, e, ang, need, tr, marks = [], rows = [], xs = o.xs, i, x, r, near = null, far = null;
  var apex, j, dmin;

  if (!(v0 > 0)) { fail.err = "Muzzle velocity must be a positive number (fps)."; return fail; }
  if (!(bc > 0)) { fail.err = "Ballistic coefficient must be a positive number."; return fail; }
  if (!GSX_BAL_PREP[model]) { fail.err = "Drag model must be G1 or G7."; return fail; }
  if (!(zero > 0) || zero > K.MAXYD) { fail.err = "Zero distance must be between 0 and " + K.MAXYD + " yd."; return fail; }
  if (!(maxX > 0)) maxX = 600;
  if (maxX > K.MAXYD) maxX = K.MAXYD;
  if (!(step > 0)) step = 25;
  if (maxX / step > 5000) step = maxX / 5000;
  if (!(sub >= 1)) sub = 1;

  atm = gsxBalAtmos({ altFt: o.altFt, tempF: o.tempF });
  e = {
    p: GSX_BAL_PREP[model],
    kd: Math.PI / 8 * atm.rho / (bc * K.BC_SI),
    ia: 1 / atm.a,
    g: K.G,
    v0: v0 * K.FT,
    h: hIn * K.IN,
    hIn: hIn,
    vmin: K.VMIN,
    s: { vx: 0, vy: 0, y: 0, t: 0 }
  };
  // Shorter steps only for extreme drag (very low BC): keep each step well under
  // 1/20 of the distance over which drag halves the speed.
  sub = Math.max(sub, Math.ceil(20 * K.YD * e.kd * 0.7));
  e.nsub = sub;
  e.hx = K.YD / sub;

  ang = gsxBalZero(e, zero * K.YD);
  if (!gsxBalIsNum(ang)) {
    fail.err = "The bullet cannot reach " + zero + " yd above the line of sight; zero closer or check velocity and BC.";
    return fail;
  }

  // Distances wanted in the rows: 0, every step to maxX, maxX itself, and xs.
  marks.push(0);
  for (i = 1; i * step < maxX - 1e-9; i++) marks.push(i * step);
  marks.push(maxX);
  if (xs && xs.length) {
    for (i = 0; i < xs.length; i++) {
      x = gsxBalNum(xs[i], NaN);
      if (x >= 0 && x <= K.MAXYD) marks.push(x);
    }
  }
  marks.sort(gsxBalCmp);
  need = Math.max(Math.ceil(marks[marks.length - 1] - 1e-9), Math.ceil(zero - 1e-9), 1);

  tr = gsxBalRun(e, ang, need, K.MAXYD);
  tr.v0 = v0; tr.wind = wind; tr.wGr = wGr;

  for (i = 0; i < marks.length; i++) {
    if (i > 0 && marks[i] - marks[i - 1] < 1e-9) continue;
    r = gsxBalRowAt(tr, marks[i]);
    if (r) rows.push(r);
  }

  // Line-of-sight crossings: near = first upward crossing, far = first downward one.
  if (tr.y[0] === 0) near = 0;
  for (i = 0; i < tr.n; i++) {
    if (near === null && tr.y[0] < 0 && tr.y[i] < 0 && tr.y[i + 1] >= 0) near = gsxBalCross(tr, i);
    if (tr.y[i] > 0 && tr.y[i + 1] <= 0) { far = gsxBalCross(tr, i); break; }
  }

  // Apex: where the path slope changes from up to down.
  apex = { x: 0, y: tr.y[0] };
  if (tr.dy[0] > 0) {
    apex = { x: tr.n, y: tr.y[tr.n] };
    for (j = 0; j < tr.n; j++) {
      if (tr.dy[j] > 0 && tr.dy[j + 1] <= 0) {
        dmin = j + tr.dy[j] / (tr.dy[j] - tr.dy[j + 1]);
        apex = { x: dmin, y: gsxBalTrackY(tr, dmin) };
        break;
      }
    }
  }

  return {
    ok: true,
    err: "",
    angle: ang,        // launch angle above the line of sight, radians
    near: near,        // yards, or null
    far: far,          // yards, or null
    apex: apex,        // { x: yards, y: inches above the line of sight }
    rows: rows,
    atm: atm,          // air used: { rho, a, tempF, pInHg }
    trk: tr            // per-yard track used by gsxBalAt
  };
}

// Row at any distance x (yards) for drawing a smooth chart. Uses the per-yard track
// when present, otherwise linear interpolation between rows. Null outside the data.
function gsxBalAt(sol, x) {
  var rows, i, a, b, u, k, out;
  if (!sol || !sol.ok || !(x >= 0)) return null;
  if (sol.trk) return gsxBalRowAt(sol.trk, x);
  rows = sol.rows;
  if (!rows || !rows.length || x > rows[rows.length - 1].x) return null;
  for (i = 1; i < rows.length && rows[i].x < x; i++) {}
  if (i >= rows.length) return rows[rows.length - 1];
  a = rows[i - 1]; b = rows[i];
  u = b.x > a.x ? (x - a.x) / (b.x - a.x) : 0;
  out = {};
  for (k in a) {
    if (a.hasOwnProperty(k)) out[k] = a[k] + (b[k] - a[k]) * u;
  }
  out.x = x;
  return out;
}

// Muzzle velocity adjusted by deltaInches of barrel length at kPerIn fps per inch.
function gsxBalVel(v0, deltaInches, kPerIn) {
  return v0 + deltaInches * kPerIn;
}

