// Gunsemble photoreal pass, S&W Bodyguard 380 (item 109381): S&W's polymer frame and the parts in it (its slide,
// barrel and sights: real_pistol_bo.js), traced from S&W's photographs of the gun at their true scale, in the slide's mm
// (the right one read as px = 123 + 9.03x, py = 262.5 - 9.03y, the left as px = 1150 - 8.96x, py = 280.5 - 8.96y): the
// right one's cut-out edge for the outline, the guard's opening and the trigger, and the right side's recess and
// release plate; the left one for the left side's raised band with the three controls' pockets, the levers, the
// release button, the grip's panels and medallion; the top one (its camera about 570 mm over the slide, so the scale
// falls with depth: each part read at its own height, the scale set by the slide's own sides) for the beavertail's
// plan, the channel in its top and how far the band and the levers stand out beside the slide; the top-back and
// three-quarter ones for the band, the channel and the steel rails at the slide's foot. Moulded as S&W moulds it: a
// coarse stippled panel above and below the plain medallion on each side, each edged by a fine groove (both side
// photographs: a dark line 0.3 to 0.4 mm wide all round, so neither a raised nor a sunk panel), stipple on the back
// strap and on the front strap under the guard, fine stipple elsewhere; the text moulded on the right and the words
// in the pockets are not drawn.
var GSX_BOFR = {
  top: -8.1, F: 121.7,
  // half widths: under the slide (the top photograph: the frame there is hidden under the slide's 9.5), the grip (S&W:
  // 0.75 in wide; the top photograph shows nothing of the grip beside the slide, so it is no wider), the guard's bar
  // (no photograph shows it from above or below: the Bodyguard 2.0's)
  hwU: 9.35, hwG: 9.5, hwT: 5.6,
  // the side outline (the right photograph's cut-out edge, the left one's within 0.4 mm), the guard left out: the top
  // under the slide, the beavertail and the web under it, the back strap, the heel behind the magazine's base pad, the
  // foot over the pad, the front strap with its finger groove, the guard's rear post up the opening's rear wall, over
  // the opening's top, down to the opening's front top and out to the guard's front, the dust cover's foot, its front
  // under the slide's chin
  out: [[121.7, -8.1, "c"], [0.0, -8.1, "c"], [-0.3, -8.8], [-1.27, -8.95], [-2.17, -9.3], [-3, -9.9], [-3.77, -10.62], [-4.53, -11.35], [-5.3, -12.02], [-6.1, -12.68], [-6.88, -13.35], [-7.58, -14.1], [-8.12, -14.93], [-8.45, -15.82], [-8.6, -16.8], [-8.32, -17.73], [-7.85, -18.5], [-7.18, -19.18], [-6.38, -19.77], [-5.52, -20.33], [-4.7, -20.9], [-3.92, -21.52], [-3.18, -22.23], [-2.45, -23], [-1.8, -23.8], [-1.23, -24.62], [-0.72, -25.5], [-0.3, -26.4], [0.08, -27.32], [0.4, -28.3], [0.65, -29.3], [0.8, -30.3], [0.88, -31.33], [0.88, -32.4], [0.8, -33.48], [0.65, -34.5], [0.4, -35.5], [0.05, -36.42], [-0.35, -37.28], [-0.7, -38.18], [-0.98, -39.12], [-1.2, -40.1], [-1.45, -41.08], [-1.75, -42.02], [-1.98, -42.98], [-2.12, -43.9], [-2.3, -44.83], [-2.55, -45.8], [-2.83, -46.77], [-3.05, -47.7], [-3.25, -48.58], [-3.45, -49.45], [-3.68, -50.4], [-3.9, -51.38], [-4.1, -52.33], [-4.35, -53.27], [-4.65, -54.22], [-4.9, -55.2], [-5.1, -56.2], [-5.32, -57.2], [-5.6, -58.2], [-5.88, -59.18], [-6.1, -60.1], [-6.3, -61.02], [-6.53, -62], [-6.75, -63], [-6.93, -64], [-7.1, -64.97], [-7.28, -65.93], [-7.4, -66.88], [-7.55, -67.8], [-7.75, -68.72], [-7.93, -69.7], [-8.05, -70.7], [-8.12, -71.7], [-8.22, -72.7], [-8.32, -73.7], [-8.38, -74.7], [-8.45, -75.73], [-8.53, -76.75], [-8.55, -77.72], [-8.5, -78.7], [-8.43, -79.73], [-8.4, -80.8], [-8.38, -81.85], [-8.25, -82.8], [-7.85, -83.57], [-7.07, -84.07], [-6.1, -84.38], [-5.1, -84.58], [-4.1, -84.7], [-4.1, -84.7, "s"], [0.3, -84.7], [1.3, -84.4], [2.1, -83.9],
    [2.9, -83.3, "c"], [2.95, -79.2, "cs"], [35.3, -79.2], [35.67, -78.43], [36.33, -77.8], [36.9, -77.05], [37.23, -76.12], [37.52, -75.22], [37.92, -74.38], [38.42, -73.53], [39, -72.7], [39.65, -71.92], [40.4, -71.22], [41.18, -70.57], [41.75, -69.83], [42, -68.9], [41.62, -68.08], [41.3, -67.2], [41.05, -66.28], [40.9, -65.3], [40.83, -64.27], [40.82, -63.22], [40.95, -62.23], [41.23, -61.33], [41.58, -60.48], [41.85, -59.57], [42, -58.65], [42.15, -57.77], [42.48, -56.9], [42.98, -56.03], [43.55, -55.2], [44.23, -54.45], [44.97, -53.77], [45.7, -53.1], [46.5, -52.5], [47.4, -52.1], [48.4, -51.75],
    [49.5, -51.4], [50.3, -51.3, "c"], [50.5, -46.1], [49.8, -45.3], [49.2, -44.6], [48.6, -43.7], [48.3, -42.8], [48.0, -41.9], [47.7, -40.9],
    [47.5, -39.9], [47.5, -38.8], [47.6, -37.8], [47.6, -36.9], [48.0, -35.9], [48.2, -34.9], [48.4, -33.9], [48.6, -32.9], [48.9, -31.9],
    [49.2, -31.0], [49.5, -30.1], [49.8, -29.2], [50.4, -28.3], [50.9, -27.5], [51.7, -26.9], [52.5, -26.1], [53.4, -25.6], [54.4, -25.4, "s"],
    [80.0, -25.4], [81.0, -25.5], [81.9, -25.9], [82.8, -26.2], [83.7, -26.6], [84.5, -27.3], [85.3, -28.1], [85.9, -28.8], [86.5, -29.6],
    [86.9, -30.5, "c"], [92.2, -29.6], [92.5, -29.2], [93.0, -28.3], [93.6, -27.5], [94.1, -26.7], [94.8, -26.0], [95.6, -25.3], [96.3, -24.8],
    [97.1, -24.2], [98.0, -23.6], [98.9, -23.2], [99.8, -22.6], [100.7, -22.3], [101.6, -21.9], [102.4, -21.5], [103.4, -21.3], [104.3, -21.0],
    [105.3, -20.8], [106.3, -20.7], [107.3, -20.45], [108.3, -20.35, "s"], [120.4, -20.4], [121.3, -20.1], [121.6, -19.2], [121.7, -18.2, "s"]],
  // the guard: its outline (closed inside the frame) and its opening (the right photograph's hole with the trigger
  // taken out of it)
  gO: [[50.0, -22.0, "c"], [94.8, -22.0, "c"], [94.8, -26.0], [94.1, -26.7], [93.6, -27.5], [93.0, -28.3], [92.5, -29.2],
    [92.12, -30.13], [91.8, -31.1], [91.48, -32.1], [91.15, -33.1], [90.9, -34.08], [90.68, -35], [90.4, -35.92], [90.12, -36.9], [89.88, -37.88], [89.62, -38.82], [89.38, -39.8], [89.1, -40.8], [88.82, -41.8], [88.58, -42.8], [88.3, -43.8], [88, -44.78], [87.65, -45.7], [87.17, -46.55], [86.6, -47.32], [86, -48.1], [85.35, -48.9], [84.62, -49.65], [83.88, -50.3], [83.07, -50.88], [82.2, -51.43], [81.3, -51.93], [80.38, -52.27], [79.4, -52.5], [78.4, -52.7], [76.8, -52.85], [74.05, -52.9], [71.35, -52.93], [69.47, -52.98], [67.53, -53], [65.6, -52.98], [64.28, -52.92], [63.23, -52.88], [62.2, -52.8], [61.2, -52.65], [60.2, -52.45], [59.22, -52.27], [58.27, -52.12], [57.3, -52], [56.3, -51.88], [55.3, -51.68], [54.3, -51.42], [53.3, -51.23], [52.28, -51.12], [51.23, -51.15], [50.2, -51.27], [49.22, -51.47], [48.3, -51.77], [47.4, -52.12], [46.52, -52.55], [45.7, -53.1, "c"], [44.8, -45.0, "c"], [46.0, -30.0, "c"]],
  gI: [[54.4, -25.4, "s"], [80, -25.4], [80.97, -25.58], [81.9, -25.88], [82.8, -26.23], [83.67, -26.68], [84.5, -27.33], [85.25, -28.07], [85.9, -28.83], [86.45, -29.62], [86.9, -30.5], [87.25, -31.42], [87.5, -32.4], [87.65, -33.42], [87.65, -34.48], [87.53, -35.5], [87.38, -36.5], [87.18, -37.5], [86.9, -38.48], [86.62, -39.42], [86.35, -40.4], [86.05, -41.4], [85.78, -42.35], [85.5, -43.23], [85.17, -44.1], [84.78, -44.97], [84.27, -45.8], [83.65, -46.58], [82.92, -47.3], [82.18, -47.98], [81.38, -48.57], [80.5, -49.05], [79.6, -49.42], [78.67, -49.73], [77.7, -49.9], [76.7, -50], [75.7, -50.1, "s"], [64.7, -50.1], [63.65, -50.08], [62.67, -50], [61.7, -49.88], [60.7, -49.68], [59.7, -49.45], [58.7, -49.27], [57.7, -49.12], [56.7, -48.97], [55.7, -48.8], [54.73, -48.55], [53.8, -48.23], [52.95, -47.83], [52.15, -47.33], [51.33, -46.75], [50.53, -46.08], [49.83, -45.32], [49.2, -44.55], [48.67, -43.7], [48.3, -42.8], [48, -41.88], [47.73, -40.9], [47.55, -39.88], [47.52, -38.83], [47.57, -37.82], [47.7, -36.88], [47.95, -35.9], [48.2, -34.9], [48.4, -33.9], [48.62, -32.9], [48.9, -31.92], [49.2, -31], [49.5, -30.1], [49.88, -29.2], [50.38, -28.32], [50.97, -27.55], [51.7, -26.85], [52.52, -26.17], [53.4, -25.6]],
  // the foot over the base pad, flat (both side photographs), and the heel behind the pad 5.5 mm lower; the magazine's
  // front line (ang off upright, through ml: the right photograph's well edge seen through the pad's notch and the
  // release's place), the well back from it (from, to; half width low, high; rounding)
  foot: -79.2, heel: [2.95, -84.7], ml: [33.0, -79.2], ang: 15.9, well: [0.0, 27.8, 6.0, 5.6, 2.0],
  // rooms under the slide for the barrel's lug (x from, to, floor, half width), the recoil spring (x from, floor, half
  // width: the floor kept over the slide's chin, 16.9 under the bore), the trigger's slot (x from, to, y from, to,
  // half width)
  lug: [60.5, 75.5, -13.2, 4.6], rsp: [76.0, -16.8, 4.2], tsl: [58.0, 71.6, -30.0, -15.5, 3.35],
  // the channel in the beavertail's top, open into the slide's keyhole (the top photograph: dark from 2.7 behind the
  // slide's foot, 5.6 across; the top-back one: black inside): x from, to, floor, half width; the dark under its top
  ch: [-2.7, 9.0, -15.0, 2.8], chD: -9.9,
  // the beavertail's plan (the top photograph's outline, read at its height: half widths from its flat end)
  bt: { pl: [[-8.6, 0.0], [-8.6, 5.2], [-8.35, 6.2], [-8.0, 6.6], [-7.45, 7.1], [-6.96, 7.3], [-6.47, 7.46], [-6.0, 7.67], [-5.5, 7.83],
    [-5.0, 8.0], [-4.5, 8.1], [-4.05, 8.25], [-3.56, 8.41], [-3.1, 8.5], [-2.6, 8.6], [-2.1, 8.7], [-1.7, 8.8], [-1.2, 8.9], [-0.8, 9.0],
    [-0.3, 9.15], [0.1, 9.2], [0.5, 9.3]], x: 3.0, y: -31.5 },
  // the raised band on the left that holds the controls (the left photograph: its edge a soft dark line, darkest 1.0
  // under the band's face, 1.8 mm across; the top photograph: it stands to 10.6 off the centre line, 1.1 beyond the
  // slide; the three-quarter one: a step down to the side below; not on the right): its foot's outline, the width of
  // its sloping edge, its face
  band: { foot: [[5.8, -5.0, "c"], [66.4, -5.0, "c"], [66.4, -20.5], [65.6, -22.4], [64.0, -23.4], [62.0, -23.85], [60.0, -23.9], [58.0, -23.9],
    [57.0, -23.7], [55.5, -22.9], [54.0, -22.1], [53.0, -21.5], [52.0, -21.0], [51.0, -20.15], [50.0, -19.9, "s"], [31.0, -19.9], [30.0, -20.0],
    [28.0, -20.1], [26.0, -20.3], [24.0, -20.6], [22.0, -20.9, "s"], [12.0, -20.9], [11.0, -20.75], [10.0, -20.4], [9.2, -19.6], [8.64, -18.51],
    [8.34, -17.51], [8.14, -16.51], [7.84, -15.26], [7.54, -14.26], [7.14, -12.76], [6.84, -11.26], [6.54, -9.76], [6.2, -8.1]], w: 1.8, out: 10.6 },
  // the pockets in the band (the left photograph's dark walls; corner radii), cut to the side under the band: the thumb
  // safety's (its rear wall leaning as the band's end does), the slide stop's, the take-down lever's (rounded below
  // for the lever to swing down into it)
  pk: { saf: [[10.4, -7.0, 0], [21.5, -7.0, 0], [21.5, -17.9, 1.2], [12.8, -17.9, 1.0]],
    sp: [[31.25, -7.0, 0], [42.97, -7.0, 0], [42.97, -16.9, 1.2], [31.25, -16.9, 1.2]],
    td: [[49.4, -7.0, 0], [63.6, -7.0, 0], [63.6, -20.0, 1.2], [61.0, -21.0, 0], [58.0, -21.0, 0], [56.0, -20.5, 0], [54.0, -19.5, 0],
      [52.0, -17.9, 0], [51.0, -16.8, 0], [50.1, -14.6, 0], [49.6, -12.6, 0]] },
  // the long recess over the trigger on the right (the right photograph: a stadium, 0.5 deep)
  rec: [25.75, 47.25, -21.05, 2.25, 0.5],
  // the pins through the frame (both photographs: hollow, a dark chamfer round each): x, y, radius
  pins: [[2.08, -18.5, 1.45], [73.3, -20.1, 1.45]],
  // the grip's panels (the left photograph; the right one agrees round the medallion): corner radii; the medallion
  // between them (centre, the rim's outer and inner radii: moulded, raised; drawn plain) and the panels' cut round it
  up: [[6.2, -40.6, 1.2], [13.5, -40.6, 0], [15.0, -41.05, 0], [17.0, -41.85, 0], [19.0, -42.3, 0], [21.0, -42.85, 0], [23.0, -43.3, 0],
    [25.0, -43.6, 0], [27.0, -44.05, 0], [29.0, -44.4, 0], [31.0, -44.7, 0], [32.4, -45.3, 0.8], [33.1, -46.8, 0], [32.9, -48.7, 0],
    [32.2, -52.0, 0], [31.4, -55.4, 0], [30.6, -57.6, 1.2], [22.14, -57.6, 0], "arcU", [9.26, -57.6, 0], [3.7, -57.6, 1.2], [3.6, -56.0, 0],
    [3.85, -54.0, 0], [4.9, -48.0, 0], [5.95, -42.0, 0]],
  lo: [[1.45, -59.5, 1.2], [9.28, -59.5, 0], "arcL", [22.12, -59.5, 0], [29.7, -59.5, 1.0], [26.6, -74.6, 0], [26.3, -75.3, 1.2],
    [-0.2, -75.3, 1.2], [-0.06, -74.1, 0], [1.33, -60.6, 0]],
  logo: [15.7, -58.5, 5.26, 4.43], cut: 6.5,
  // the straps' stipple (the left photograph): the back strap's to 1.9 in front of the slide's foot, the front strap's
  // behind a line from (33.3, -51.5) to (32.5, -79.2), smooth below -64 there (the finger rest)
  bs: [1.9, -38.0, -82.0], fsT: [33.3, -51.5, 32.5, -79.2, -64.0],
  // the magazine release (both photographs): the left button's recess, a teardrop (round end: centre, radius; tail:
  // centre, radius) round S&W's round grooved button; on the right the release's other end, a flat plate in a recess
  // (its outline; the gap round it)
  relL: { c: [43.5, -46.5, 3.2], t: [40.2, -49.0, 1.5], btn: [43.7, -46.5, 2.2], dep: 1.5 },
  relR: { pts: [[36.07, -43.05, "c"], [45.07, -43.47], [46.6, -44.3], [47.2, -45.7], [46.7, -47.6], [45.6, -49.3, "c"], [41.75, -49.3, "c"], [36.2, -46.8, "c"]], gap: 0.35 },
  // the steel rails at the slide's foot (the top-back photograph, in the keyhole's foot: 5.1 to 8.4 each side, up to
  // 2.15 over the frame's top): x from, to, y top, z from, to
  rail: [0.4, 10.4, -5.95, 5.1, 8.4]
};
// the grip's coordinates: e back from the magazine's front line (ang off upright, through ml)
function gsxBoE(x, y) { var Q = GSX_BOFR, a = Q.ang * Math.PI / 180; return -(x - Q.ml[0]) * Math.cos(a) + (y - Q.ml[1]) * Math.sin(a); }
// whether a build gets S&W's frame: the Bodyguard 380 on its factory frame (the catalog's slimline subcompact one) with
// no magwell or base plate of another make
function gsxBoFrTag(t) {
  var id = t && t.firearmId;
  if (!id || !GSX_BO.ids[id]) return "";
  try { var f = pT(t); if (!f || !/^(gx-fr-slim-sub$|pf-fr-full)/.test(f.id)) return ""; } catch (e) { return ""; }
  var pk = t.picks || {};
  return pk.baseplate || pk.magwell ? "" : "bo" + GSX_BO.ids[id] + "/";
}
// the foot's height at x, for the edges' rounding: the heel behind the base pad, the foot over it
function gsxBoFootY(x) { var Q = GSX_BOFR; return Q.heel[1] + (Q.foot - Q.heel[1]) * gsxSs(Q.heel[0] - 1.5, Q.heel[0] + 1.0, x); }
// a closed outline from [x, y, corner radius] points, "arcU" / "arcL" standing for the panels' cut round the
// medallion's top / foot between the points either side; filleted, then filled in to points 0.25 apart
function gsxBoLoop(L) {
  var LO = GSX_BOFR.logo, R = GSX_BOFR.cut, P = [], i, k;
  for (i = 0; i < L.length; i++) {
    var p = L[i];
    if (typeof p !== "string") { P.push(p); continue; }
    var A = L[i - 1], B = L[i + 1], a0 = Math.atan2(A[1] - LO[1], A[0] - LO[0]), a1 = Math.atan2(B[1] - LO[1], B[0] - LO[0]);
    if (a1 < a0) a1 += 2 * Math.PI;
    for (k = 1; k < 16; k++) { var a = a0 + (a1 - a0) * k / 16; P.push([LO[0] + R * Math.cos(a), LO[1] + R * Math.sin(a), 0]); }
  }
  var F = GSXS.fillet(P), out = [];
  for (i = 0; i < F.length; i++) {
    var u = F[i], v = F[(i + 1) % F.length], m = Math.max(1, Math.ceil(Math.hypot(v[0] - u[0], v[1] - u[1]) / 0.25));
    for (k = 0; k < m; k++) out.push([u[0] + (v[0] - u[0]) * k / m, u[1] + (v[1] - u[1]) * k / m]);
  }
  return out;
}
// the frame's body: the side outline extruded to its widths with its edges rounded; behind x 3 and over the web the
// sides are the beavertail's plan outline
function gsxBoFrBody() {
  var Q = GSX_BOFR, S = GSXS, SH = S.shape(gsxCurve(Q.out, true, 0.4), 0.25), BT = Q.bt;
  var wf = S.bake2(SH, function (x, y) { return Q.hwU + (Q.hwG - Q.hwU) * gsxSs(-31, -36, y) * (1 - gsxSs(44, 50, x)); });
  var rf = S.bake2(SH, function (x, y) {
    var r = 0.45 + (2.2 - 0.45) * gsxSs(-9.5, -15, y);
    if (x > 95) r = Math.min(r, 1.2);
    var g = gsxSs(-24, -34, y) * (1 - gsxSs(44, 49, x));
    if (g > 0) {
      var rg = 4.6, dB = y - gsxBoFootY(x);
      if (dB < 5) rg = Math.min(rg, 0.9 + (rg - 0.9) * gsxSm((dB - 0.3) / 4.7));
      r += (rg - r) * g;
    }
    // a small round on the guard's opening and the front strap's top (S&W's side photographs: a crisp edge there)
    var go = gsxSs(44, 47.5, x) * (1 - gsxSs(88, 92, x)) * gsxSs(-55, -52, y);
    if (go > 0 && r > 0.6) r += (0.6 - r) * go;
    return r;
  });
  var pl = BT.pl, P2 = pl.map(function (p) { return [p[0], p[1]]; });
  P2.push([pl[pl.length - 1][0] + 1.5, Q.hwU, "s"], [30, Q.hwU, "c"], [30, -Q.hwU, "cs"], [pl[pl.length - 1][0] + 1.5, -Q.hwU]);
  for (var k = pl.length - 1; k >= 1; k--) P2.push([pl[k][0], -pl[k][1]]);
  var PL = S.shape(gsxCurve(P2, true, 0.25), 0.15), wm = Q.hwG + 0.3;
  return { f: function (x, y, z) {
    var d2 = SH.d(x, y), rr = rf(x, y), g;
    if (x < BT.x && y > BT.y) g = PL.d(x, z);
    else { var ww = wf(x, y); if (rr > ww) rr = ww; g = Math.abs(z) - ww; }
    var qx = d2 + rr, qy = g + rr, ox = Math.max(qx, 0), oy = Math.max(qy, 0);
    return Math.min(Math.max(qx, qy), 0) + Math.sqrt(ox * ox + oy * oy) - rr;
  }, b: [SH.b[0], SH.b[1], -wm, SH.b[2], SH.b[3], wm] };
}
// the raised band on the left: its face B.out off the centre line, its edge sloping down to the side over B.w from its
// foot's outline, its top the frame's top (a field a little under the true distance where the edge slopes)
function gsxBoBand() {
  var Q = GSX_BOFR, B = Q.band, S = GSXS, BF = S.shape(gsxCurve(B.foot, true, 0.3), 0.15), h = B.out - Q.hwU, c = Q.top;
  return { f: function (x, y, z) {
    var d = BF.d(x, y), u = -z, zf = Q.hwU + h * gsxSm(-d / B.w);
    var f = Math.max(Math.max((u - zf) * 0.72, Q.hwU - 1.0 - u), d);
    return S.smax(f, y - c, 0.25);
  }, b: [BF.b[0], BF.b[1], -(B.out + 0.5), BF.b[2], Math.min(BF.b[3], c + 0.5), -(Q.hwU - 1.2)] };
}
// the frame's field and its texture callback
function gsxBoFrSdf() {
  var Q = GSX_BOFR, S = GSXS, c = Q.top, F = Q.F, B = Q.band;
  var guard = S.extrude(S.shape([gsxCurve(Q.gO, true, 0.4), gsxCurve(Q.gI, true, 0.3)], 0.2), Q.hwT, 0.7);
  var body = gsxBoFrBody(), base = S.blend(0.5, S.blend(1.0, body, guard), gsxBoBand()), cuts = [], W = Q.well;
  // the magazine well (grip coordinates), narrower at the top where the magazine's top sits under the slide
  cuts.push({ f: function (x, y, z) {
    var e = gsxBoE(x, y), hw = W[2] + (W[3] - W[2]) * gsxSs(-26, -20, y), de2 = Math.max(W[0] - e, e - W[1]) + W[4], dz = Math.abs(z) - hw + W[4], oe = Math.max(de2, 0), oz = Math.max(dz, 0);
    return Math.sqrt(oe * oe + oz * oz) + Math.min(Math.max(de2, dz), 0) - W[4];
  }, b: [1, -90, -W[2] - 1, 60, c + 3, W[2] + 1] });
  var LG = Q.lug, RS = Q.rsp, TS = Q.tsl, CH = Q.ch;
  cuts.push(S.box(LG[0], LG[1], LG[2], c + 4, -LG[3], LG[3], 0.5), S.box(RS[0], F + 4, RS[1], c + 4, -RS[2], RS[2], 0.5), S.box(TS[0], TS[1], TS[2], TS[3], -TS[4], TS[4], 0.4));
  // the channel in the beavertail's top
  cuts.push(S.box(CH[0], CH[1], CH[2], c + 4, -CH[3], CH[3], 0.6));
  // the guard's opening, through (it rounds the body's walls round it too)
  var GI = S.shape(gsxCurve(Q.gI, true, 0.3), 0.2);
  cuts.push({ f: function (x, y, z) { return GI.d(x, y); }, b: [GI.b[0] - 0.5, GI.b[1] - 0.5, -16, GI.b[2] + 0.5, GI.b[3] + 0.5, 16] });
  // the pockets in the band, to the side under it
  var recS = function (sh, side, d, rd, w) { return S.extrude(sh, 3, rd || 0.5, side * (w + 3 - d)); };
  ["saf", "sp", "td"].forEach(function (k) { cuts.push(recS(gsxShape(Q.pk[k], 0, 0.12), -1, B.out - Q.hwU, 0.35, B.out)); });
  // the long recess on the right
  var RC = Q.rec;
  cuts.push({ f: function (x, y, z) {
    var px = x - Math.max(RC[0], Math.min(RC[1], x)), d2 = Math.hypot(px, y - RC[2]) - RC[3];
    return Math.max(d2, Q.hwU - RC[4] - z);
  }, b: [RC[0] - RC[3] - 0.5, RC[2] - RC[3] - 0.5, Q.hwU - RC[4] - 0.5, RC[1] + RC[3] + 0.5, RC[2] + RC[3] + 0.5, Q.hwU + 3] });
  // the release: the left button's recess (1.5 deep from the face) and the right plate's (0.8, a 0.35 gap round it)
  var RL = gsxBoRelL(0), RRs = gsxBoRelR(), RG = GSX_BOFR.relR.gap;
  var zL = gsxBgFaceZ(base.f, GSX_BOFR.relL.c[0], GSX_BOFR.relL.c[1], -1), zR = gsxBgFaceZ(base.f, 42.0, -46.2, 1);
  cuts.push({ f: function (x, y, z) { return Math.max(RL(x, y), z - (zL + 1.5)); }, b: [37.0, -52.0, -14, 48.0, -42.0, zL + 2.0] });
  cuts.push({ f: function (x, y, z) { return Math.max(RRs.d(x, y) - RG, (zR - 0.8) - z); }, b: [34.5, -51.0, zR - 1.3, 48.5, -41.5, 14] });
  // the pins' holes, a 0.25 chamfer at the faces (the base field gives how far under the face)
  Q.pins.forEach(function (n) {
    cuts.push({ f: function (x, y, z) { var fb = base.f(x, y, z); return (Math.hypot(x - n[0], y - n[1]) - n[2] - 0.05 - Math.max(0, 0.25 + fb)) * 0.7071; },
      b: [n[0] - n[2] - 0.7, n[1] - n[2] - 0.7, -14, n[0] + n[2] + 0.7, n[1] + n[2] + 0.7, 14] });
  });
  var frame = S.sub.apply(null, [base, 0.3].concat(cuts));
  // ---- S&W's textures
  var PU = S.shape(gsxBoLoop(Q.up), 0.15), PLo = S.shape(gsxBoLoop(Q.lo), 0.15), LO = Q.logo, BS = Q.bs, FT = Q.fsT;
  var SH = S.shape(gsxCurve(Q.out, true, 0.4), 0.25);
  var PK = ["saf", "sp", "td"].map(function (k) { return gsxShape(Q.pk[k], 0, 0.12); });
  var tex = function (x, y, z, nx, ny, nz) {
    if (y > -8.7 && ny > 0.6) return null;
    var fs = 0.15 + 0.13 * gsxSs(-21, -27, y) * (1 - gsxSs(44, 50, x));
    // the pockets' floors and the medallion's ground: smooth (the left photograph)
    if (z < -Q.hwU + 0.25 && z > -Q.hwU - 0.6 && y > -21.5 && x > 9.5 && x < 64.2) {
      for (var i = 0; i < 3; i++) if (PK[i].d(x, y) < 0.1) return [1, 2, 0.4, 0.03];
    }
    if (Math.hypot(x - LO[0], y - LO[1]) < Q.cut - 0.3) return [1, 2, 0.4, 0.03];
    // the band's sloping lower edge and the pockets' walls: smooth (the left photograph; stippled, their slopes read as
    // dark specks)
    if (z < -Q.hwU + 0.3 && y > -25.5 && x > 4.0 && x < 68.0 && (ny > 0.35 || ny < -0.35)) return [1, 2, 0.4, 0.03];
    // the grip's panels, inside their grooves
    var m = Math.max(-PU.d(x, y), -PLo.d(x, y)) - 0.3;
    if (m > 0) { var tm = Math.min(1, m / 0.4); return [1, 2 + tm, 0.4, fs + (0.85 - fs) * tm]; }
    // the back strap's stipple and the front strap's under the guard (smooth on the finger rest below)
    var dIn = -SH.d(x, y);
    if (y < BS[1] && y > BS[2] && x < BS[0] + 0.4) { var mb = Math.min(BS[0] - x, y - BS[2], BS[1] - y, dIn + 3) ; if (mb > -0.4) { var tb = Math.min(1, (mb + 0.4) / 0.5); return [1, 2 + tb, 0.4, fs + (0.85 - fs) * tb]; } }
    var xf = FT[0] + (FT[2] - FT[0]) * (y - FT[1]) / (FT[3] - FT[1]);
    if (y < FT[1] + 0.4 && y > FT[4] - 0.4 && x > xf - 0.4) { var mf = Math.min(x - xf, FT[1] - y, y - FT[4]); var tf = Math.min(1, (mf + 0.4) / 0.5); return [1, 2 + tf, 0.4, fs + (0.85 - fs) * tf]; }
    if (y <= FT[4] && x > 31.8 && y > -79.6) return [1, 2, 0.4, 0.06];
    return [1, 2, 0.4, fs];
  };
  return { f: frame, tex: tex, base: base, body: body };
}
function gsxBoFrSdfC() { return H("pistol/bo/fr/sdf", gsxBoFrSdf); }
// the left release's teardrop recess (inset: how far inside its edge) and the right plate's outline
function gsxBoRelL(inset) { var R = GSX_BOFR.relL; return gsxBgTear(R.c, R.c[2] - inset, R.t, R.t[2] - inset); }
function gsxBoRelR() { return GSXS.shape(gsxCurve(GSX_BOFR.relR.pts, true, 0.15), 0.08); }
// the grooves round the grip's panels (the photographs' dark lines: near black, a hair over the surface), the plain
// medallions, the steel rails at the slide's foot and the dark in the beavertail's channel
function gsxBoTrim(R) {
  var Q = GSX_BOFR, S = GSXS, w = Q.hwG, LO = Q.logo, b = new U(), out = [];
  var prof = [[-0.19, -0.09], [-0.13, 0.03], [0.13, 0.03], [0.19, -0.09]];
  [Q.up, Q.lo].forEach(function (L) {
    var P = gsxBoLoop(L), loop = P.concat(P.slice(0, 9));
    [1, -1].forEach(function (s) { b.add("gsxCavity", gsxBgSweepS(loop, prof, R.f.f, s)); });
  });
  [1, -1].forEach(function (s) {
    var mz = function (pr) { return s > 0 ? pr : pr.map(function (p) { return [-p[0], p[1]]; }).reverse(); };
    b.add("frame", gsxTurnZ(mz([[w - 0.3, 0], [w - 0.3, LO[2]], [w + 0.28, LO[2]], [w + 0.42, LO[2] - 0.14], [w + 0.42, LO[3] + 0.12], [w + 0.36, LO[3]],
      [w + 0.22, LO[3]], [w + 0.22, 0]]), LO[0], LO[1], 96));
  });
  var RA = Q.rail, CH = Q.ch;
  [1, -1].forEach(function (s) { out = out.concat(gsxPart().sdf("steelBright", S.box(RA[0], RA[1], Q.top - 0.3, RA[2], s > 0 ? RA[3] : -RA[4], s > 0 ? RA[4] : -RA[3], 0.2), 0.08, { lip: 1.3 }).out()); });
  out = out.concat(gsxPart().sdf("gsxCavity", S.box(CH[0] + 0.1, CH[1], CH[2] + 0.1, Q.chD, -CH[3] + 0.05, CH[3] - 0.05, 0.3), 0.15, { lip: 1.3 }).out());
  return b.build().concat(out);
}
function gsxBoFrame(t) {
  var R = gsxBoFrSdfC();
  return gsxByMat(gsxPart().sdf("frame", R.f, 0.45, { lip: 1.3, tex: R.tex }).out().concat(gsxBgTry("bo trim", function () { return gsxBoTrim(R); }) || []));
}
// ---- the parts in S&W's frame: as S&W pictures them, the trigger at rest, the thumb safety on SAFE, the slide stop
// down and the take-down lever up (the left photograph with a millimetre grid laid on it; the top one, read at each
// lever's height, for how far each stands out)
var GSX_BOPT = {
  // the trigger (the right photograph's opening round it; its upper part goes on up into the frame's slot), half width
  trg: { mat: "gsxSmoothPoly", r: 1.0, pts: [[61.0, -18.0, "c"], [60.8, -25.5], [60.9, -26.5], [61, -27.5], [61.15, -28.5], [61.35, -29.5], [61.5, -30.5], [61.62, -31.5], [61.8, -32.5], [62.03, -33.48], [62.33, -34.42], [62.67, -35.38], [63.05, -36.3], [63.5, -37.17], [64.03, -38.02], [64.57, -38.9], [65.12, -39.77], [65.7, -40.6], [66.35, -41.35], [67.1, -42.03], [67.9, -42.7], [68.68, -43.35], [69.42, -43.92], [70.22, -44.48], [71.1, -45], [72, -45.48], [72.9, -45.88], [73.78, -46.23], [74.6, -46.6], [75.6, -46.5], [75.9, -45.5], [75.22, -44.83], [74.4, -44.35], [73.5, -43.9], [72.65, -43.38], [71.88, -42.77], [71.1, -42.12], [70.35, -41.45], [69.7, -40.7], [69.1, -39.88], [68.55, -39.03], [68.12, -38.17], [67.82, -37.27], [67.58, -36.3], [67.32, -35.3], [67.15, -34.27], [67.12, -33.23], [67.22, -32.2], [67.42, -31.2], [67.7, -30.2], [68, -29.22], [68.35, -28.3], [68.8, -27.4], [69.17, -26.45], [69.3, -25.4], [69.5, -18.0, "c"]], w: 3.0 },
  // the thumb safety's lever on SAFE, traced on the left photograph at 0.05 mm: an oblong turned front up, its top edge
  // parallel to the slide's ramp 1.5 under it (both rise 0.235 a millimetre); its face 0.35 beyond the band; ten grooves
  // across it parallel to the top edge (distance under it of the first, pitch, count), as the photograph's ridges
  saf: { pts: [[10.9, -8.9, 0.5], [19.2, -6.95, 1.2], [19.7, -13.3, 1.3], [12.2, -14.15, 0.8]], out: 10.95, gr: [0.25, 0.6, 10] },
  // the slide stop's lever, a leaning parallelogram, its face 11.8 off the centre line at the rear and 11.5 at the
  // front; its ridges level (the photograph's run within 0.15 mm of level while its top edge falls 1.6): grooves from y,
  // pitch, count, kept 0.5 under the top edge
  sp: { pts: [[33.9, -8.2, 0.5], [42.0, -9.8, 0.5], [40.75, -14.7, 0.6], [32.8, -13.9, 0.6]], out: [11.8, 11.62], gr: [-9.6, 0.575, 8] },
  // the take-down lever: its rear end round (centre, radius), seven grooves along its rear part (heights; x from, to),
  // its front plain; its face 12.05 off the centre line over the grooved part, falling 1.0 towards the front from x to x
  // (the top photograph's outline at the lever's height: 12.05 at x 54 to 57, 11.03 at 61 and 62)
  td: { pts: [[50.4, -8.35, 0.3], [63.0, -8.35, 0.6], [63.0, -13.3, 0.8], [50.35, -13.6, 0.3]], arc: [54.5, -11.0, 4.9], out: 12.05, drop: [1.0, 57.0, 61.5],
    gr: [-9.0, -9.6, -10.2, -10.8, -11.4, -12.0, -12.6], gx: [49.6, 58.7] },
  // the release button: dark steel, flush with the frame's face round its recess, nine upright grooves (the photograph's
  // pitch 0.49), in a round hole in the recess's floor (radius) that reads black round it; the right plate 0.15 under
  // the face round it
  btn: { up: 0, gr: 9, pit: 0.49, hole: 2.75 }, plate: 0.15,
  // the pins: hollow steel (the photograph across each: the bore black to 0.85, the wall to 1.38, then a black ring to
  // 1.72 where the hole's chamfer is in shadow)
  pin: { r: 1.38, rs: 0.85, deep: 1.0, ring: 1.72 },
  // the recoil spring fitted between the barrel's lug and the slide's chin (x from, to; its coils 0.9 of the
  // platform's across), the guide rod's bright end in the chin's hole (x from, to, radius)
  spr: [76.4, 121.2, 0.9], head: [121.2, 124.1, 2.2],
  // the platform's magazine set in S&W's well: its front line (a point on it, its lean), moved up so its top round
  // sits 0.2 under the breech face's foot, its front 0.3 behind the well's, its length 0.87 of the platform's (S&W's
  // .380 magazine against the platform's 9 mm one), narrowed outside the rounds to the well; under the foot it is
  // flattened onto it, inside S&W's base pad
  mag: { f: [72.2, -16.0], ga: 21.6, dy: 0.95, cl: 0.31, k: 0.87, zk: 4.9, zs: 0.22, cut: -78.7, foot: [3.3, 35.2, 5.4] },
  // S&W's finger-rest base pad (the right photograph's outline), half width; its front stippled
  pad: [[3.0, -79.4, "c"], [3.05, -82.6], [3.1, -83.3], [3.9, -83.9], [4.9, -84.0], [7.0, -84.1], [9.0, -84.3], [11.0, -84.6], [13.0, -84.9],
    [15.0, -85.3], [16.8, -85.9], [18.7, -86.5], [20.6, -87.2], [22.4, -87.9], [24.1, -88.8], [25.9, -89.6], [27.7, -90.5], [29.5, -91.4],
    [31.2, -92.2], [32.4, -92.75], [33.3, -92.85], [33.95, -92.4], [34.1, -91.4], [33.85, -90.0], [33.7, -88.3], [33.8, -86.2], [34.3, -84.3],
    [35.0, -82.4], [35.5, -80.7], [35.75, -79.4, "c"]], padW: 9.0
};
// a lever's outline with a round end: the [x, y, r] corners and the arc between the last and the first point
function gsxBoArcPts(pts, A) {
  var P = pts.slice(), a = pts[pts.length - 1], b = pts[0], a0 = Math.atan2(a[1] - A[1], a[0] - A[0]), a1 = Math.atan2(b[1] - A[1], b[0] - A[0]);
  if (a1 > a0) a1 -= 2 * Math.PI;
  for (var k = 1; k < 10; k++) { var t = a0 + (a1 - a0) * k / 10; P.push([A[0] + A[2] * Math.cos(t), A[1] + A[2] * Math.sin(t), 0]); }
  return P;
}
// a lever on the left standing from the pocket's floor to its face (a function of x, or a number), rounded edges
function gsxBoLever(shape, out, r) {
  var fl = GSX_BOFR.hwU + 0.05, o = typeof out === "function" ? out : function () { return out; };
  return { f: function (x, y, z) { var u = -z; return gsxSdRmax(shape.d(x, y), Math.max(u - o(x), fl - u), r); },
    b: [shape.b[0] - 0.5, shape.b[1] - 0.5, -(o(shape.b[0]) + 1.0), shape.b[2] + 0.5, shape.b[3] + 0.5, -(fl - 0.5)] };
}
// S&W's trigger
function gsxBoTrigger() {
  var T = GSX_BOPT.trg, S = GSXS;
  return gsxByMat(gsxPart().sdf(T.mat, S.extrude(S.shape(gsxCurve(T.pts, true, 0.2), 0.08), T.w, T.r), 0.08, { lip: 1.3 }).out());
}
// S&W's thumb safety on SAFE, its grooves cut across its face
function gsxBoThumb() {
  var K = GSX_BOPT.saf, S = GSXS, SH = gsxShape(K.pts, 0, 0.06), lev = gsxBoLever(SH, K.out, 0.4), G = K.gr, a = K.pts[0], b = K.pts[1], sl = (b[1] - a[1]) / (b[0] - a[0]);
  var gr = { f: function (x, y, z) {
    var v = a[1] + (x - a[0]) * sl - y, k = Math.max(0, Math.min(G[2] - 1, Math.round((v - G[0]) / G[1])));
    return Math.max(Math.hypot((v - G[0] - k * G[1]) * 0.973, -z - K.out - 0.03) - 0.17, SH.d(x, y) + 0.35);
  }, b: [SH.b[0] - 0.2, SH.b[1] - 0.2, -K.out - 0.8, SH.b[2] + 0.2, SH.b[3] + 0.2, -K.out + 0.6] };
  return gsxByMat(gsxPart().sdf("black", S.sub(lev, 0.04, gr), 0.06, { lip: 1.3 }).out());
}
// the slide stop, its ridges along its top edge
function gsxBoStop() {
  var K = GSX_BOPT.sp, S = GSXS, SH = gsxShape(K.pts, 0, 0.06), p0 = K.pts[0], p1 = K.pts[1], sl = (p1[1] - p0[1]) / (p1[0] - p0[0]);
  var oF = function (x) { return K.out[0] + (K.out[1] - K.out[0]) * gsxSm((x - 32.8) / 9.2); }, lev = gsxBoLever(SH, oF, 0.45);
  var G = K.gr, gr = { f: function (x, y, z) {
    var k = Math.max(0, Math.min(G[2] - 1, Math.round((G[0] - y) / G[1]))), yc = G[0] - k * G[1];
    return Math.max(Math.hypot(y - yc, -z - oF(x) - 0.03) - 0.17, SH.d(x, y) + 0.3, 0.5 - (p0[1] + (x - p0[0]) * sl - y));
  }, b: [32.0, -15.5, -13.5, 43.0, -7.5, -10.8] };
  return gsxByMat(gsxPart().sdf("black", S.sub(lev, 0.04, gr), 0.06, { lip: 1.3 }).out());
}
// the take-down lever, grooved along its rear part
function gsxBoTakedown() {
  var K = GSX_BOPT.td, S = GSXS, SH = gsxShape(gsxBoArcPts(K.pts, K.arc), 0, 0.06), D = K.drop;
  var oT = function (x) { return K.out - D[0] * gsxSs(D[1], D[2], x); }, lev = gsxBoLever(SH, oT, 0.45);
  var g = K.gr.map(function (yc) { return { f: function (x, y, z) { return Math.hypot(y - yc, -z - oT(x) - 0.03, Math.max(0, x - K.gx[1])) - 0.17; }, b: [K.gx[0] - 1, yc - 0.3, -K.out - 0.3, K.gx[1] + 0.3, yc + 0.3, -K.out + 1.3] }; });
  return gsxByMat(gsxPart().sdf("black", S.sub.apply(null, [lev, 0.04].concat(g)), 0.06, { lip: 1.3 }).out());
}
// the magazine release: S&W's round ridged button on the left standing in its recess, the flat plate on the right
function gsxBoRelease() {
  var Q = GSX_BOFR, K = GSX_BOPT, S = GSXS, base = gsxBoFrSdfC().base, B = Q.relL.btn, out = [];
  var zL = gsxBgFaceZ(base.f, Q.relL.c[0], Q.relL.c[1], -1), zR = gsxBgFaceZ(base.f, 42.0, -46.2, 1), zf = zL - K.btn.up, BT = K.btn;
  var btn = { f: function (x, y, z) {
    var d = Math.hypot(x - B[0], y - B[1]) - B[2], f = gsxSdRmax(d, Math.max(zf - z, z - (zL + 1.6)), 0.3);
    var p = BT.pit, k = Math.round((x - B[0]) / p), gx = Math.abs(x - B[0] - k * p) - 0.11;
    return Math.max(f, -Math.max(gx, z - zf - 0.22, d + 0.25, Math.abs(k) - (BT.gr - 1) / 2 - 0.1));
  }, b: [B[0] - B[2] - 0.4, B[1] - B[2] - 0.4, zf - 0.4, B[0] + B[2] + 0.4, B[1] + B[2] + 0.4, zL + 2.0] };
  out = out.concat(gsxPart().sdf("steel", btn, 0.05, { lip: 1.3 }).out());
  var zh = zL + Q.relL.dep - 0.03;
  out.push({ mat: "gsxCavity", geo: gsxTurnZ([[zh, B[2] - 0.05], [zh, BT.hole], [zh - 0.02, BT.hole], [zh - 0.02, B[2] - 0.05], [zh, B[2] - 0.05]], B[0], B[1], 48) });
  var PS = gsxBoRelR(), pl = { f: function (x, y, z) { return gsxSdRmax(PS.d(x, y), Math.max(z - (zR - K.plate), (zR - 0.8) - z), 0.25); }, b: [35.4, -50.0, zR - 1.0, 47.8, -42.5, zR + 0.2] };
  out = out.concat(gsxPart().sdf("gsxSatin", pl, 0.06, { lip: 1.3 }).out());
  return gsxByMat(out);
}
// the pins through the frame: steel, their ends 0.05 under the faces in the chamfers, hollow (dark at the hollow's foot)
function gsxBoPins() {
  var Q = GSX_BOFR, fb = gsxBoFrSdfC().base.f, b = new U();
  var K = GSX_BOPT.pin, r = K.r, rs = K.rs, dp = K.deep, rg = K.ring, ch = 0.25;
  Q.pins.forEach(function (n) {
    var fr = gsxBgFaceZ(fb, n[0], n[1], 1), fl = gsxBgFaceZ(fb, n[0], n[1], -1), zr = fr - 0.05, zl = fl + 0.05, rh = n[2];
    b.add("steel", gsxTurnZ([[zl + dp, 0], [zl + dp, rs], [zl, rs], [zl, r - 0.1], [zl + 0.1, r], [zr - 0.1, r], [zr, r - 0.1], [zr, rs], [zr - dp, rs], [zr - dp, 0]], n[0], n[1], 32));
    [[zr - dp - 0.02, zr - dp + 0.02], [zl + dp - 0.02, zl + dp + 0.02]].forEach(function (zz) { b.add("gsxCavity", gsxTurnZ([[zz[0], 0], [zz[0], rs * 0.99], [zz[1], rs * 0.99], [zz[1], 0]], n[0], n[1], 24)); });
    // the black ring: a thin sleeve on the hole's wall and its chamfer, a hair in front of them
    var sv = function (f, s) { return [[f - s * 1.2, r + 0.01], [f - s * 1.2, rh - 0.015], [f - s * ch, rh - 0.015], [f + s * 0.02, rg], [f - s * 0.03, rg], [f - s * (ch + 0.06), rh - 0.04], [f - s * 1.1, r + 0.01], [f - s * 1.2, r + 0.01]]; };
    b.add("gsxCavity", gsxTurnZ(sv(fr, 1), n[0], n[1], 40)); b.add("gsxCavity", gsxTurnZ(sv(fl, -1), n[0], n[1], 40));
  });
  return b.build();
}
// S&W's finger-rest base pad, stippled on its front
function gsxBoPad() {
  var K = GSX_BOPT, S = GSXS, sh = S.shape(gsxCurve(K.pad, true, 0.3), 0.12);
  // the front's fine dimples fade in over 2 mm (the right photograph: a soft-edged patch, not a hard-edged one)
  var tx = function (x, y, z, nx, ny, nz) { var k = gsxSs(24.0, 26.5, x) * gsxSs(-81.0, -83.5, y); return k > 0.02 && (nx > 0.35 || Math.abs(nz) > 0.5) ? [1, 2, 0.4, 0.55 * k] : null; };
  return gsxPart().sdf(GSX_BOPT.trg.mat, S.extrude(sh, K.padW, 1.5), 0.12, { lip: 1.3, tex: tx }).out();
}
// S&W's frame parts where the build carries S&W's frame: trigger, levers, release, pins, the thumb safety, the trigger
// bar and the fire control housing kept inside the slimmer frame, the magazine set in S&W's well with S&W's base pad
function gsxBoFrameParts(P, t) {
  var by = function (k) { for (var i = 0; i < P.length; i++) if (P[i] && P[i].key === k) return P[i]; return null; };
  var cache = function (k, fn) { return H("pistol/bo/fr/" + k, function () { return gsxBgTry("bo " + k, fn); }); };
  var put = function (k, geo) { var p = by(k); if (p && geo) p.geo = geo; return p; };
  var uid = function (p) { return (p && p.geo && p.geo[0] && p.geo[0].geo && p.geo[0].geo.uuid) || "x"; };
  var tr = Ko(t, "trigger"); if (!tr || /^gx-tr-factory(-flat)?$/.test(tr.id)) put("trigger", cache("trigger", gsxBoTrigger));
  if (!Ko(t, "controls")) { put("slide-lock", cache("takedown", gsxBoTakedown)); put("slide-stop", cache("stop", gsxBoStop)); }
  put("mag-catch", cache("release", gsxBoRelease));
  put("frame-pins", cache("pins", gsxBoPins));
  if (!by("thumb-safety")) {
    var tg = cache("thumb", gsxBoThumb);
    if (tg) P.push({ key: "thumb-safety", name: "Thumb safety", group: "Frame", blurb: "S&W's manual thumb safety, a lever on the left of the frame behind the slide stop. Pushed up, as here, it is on SAFE; pushed down, FIRE.", geo: tg, explode: [-42, 4, 0], at: [0, 0, 0] });
  }
  // the platform's trigger bar back under S&W's trigger and inside the frame's right wall (under the recess's floor);
  // its fire control housing under the beavertail's channel and inside the walls
  var tb = by("trigger-bar");
  if (tb && tb.geo) { var g3 = tb.geo; tb.geo = H("pistol/bo/tbar/" + uid(tb), function () { return gsxPsMoved(g3, 0, 0, function (x, y, z) { return [x - 14, y, z > 0 ? z * 0.85 : z]; }); }); }
  var th = by("trigger-housing");
  if (th && th.geo) { var g4 = th.geo; th.geo = H("pistol/bo/housing/" + uid(th), function () { return gsxPsMoved(g4, 0, 0, function (x, y, z) { return [x, -21.3 + (y + 21.3) * 0.645, z * 0.75]; }); }); }
  var mg = by("magazine"), Q = GSX_BOFR, MG = GSX_BOPT.mag;
  if (mg && mg.geo) {
    var g2 = mg.geo;
    mg.geo = H("pistol/bo/mag/" + uid(mg), function () {
      var tg2 = Math.tan(MG.ga * Math.PI / 180), tb2 = Math.tan(Q.ang * Math.PI / 180), ml = Q.ml;
      var g = gsxPsMoved(g2, 0, 0, function (x, y, z) {
        var u = x - (MG.f[0] + (y - MG.f[1]) * tg2), Y = y + MG.dy, X = ml[0] - MG.cl + (Y - ml[1]) * tb2 + MG.k * u, az = Math.abs(z);
        var Z = az > MG.zk ? (z < 0 ? -1 : 1) * (MG.zk + (az - MG.zk) * MG.zs) : z;
        if (Y >= MG.cut) return [X, Y, Z];
        return [Math.min(MG.foot[1], Math.max(MG.foot[0], X)), MG.cut, Math.min(MG.foot[2], Math.max(-MG.foot[2], Z))];
      });
      return gsxByMat(g.concat(gsxBgTry("bo pad", gsxBoPad) || []));
    });
  }
}
// the recoil spring fitted between the barrel's lug and the slide's chin on S&W's rod line, the guide rod's bright end
// in the chin's hole
function gsxBoSpring(P, t) {
  var K = GSX_BOPT, rp = null; P.forEach(function (p) { if (p && p.key === "recoil-spring") rp = p; });
  if (!rp || !rp.geo || !rp.geo.length) return;
  var b = gsxMpBox(rp), ax = (rp.at && rp.at[0]) || 0, ay = (rp.at && rp.at[1]) || 0, az = (rp.at && rp.at[2]) || 0;
  var x0 = b[0] + ax, x1 = b[3] + ax, yc = (b[1] + b[4]) / 2 + ay, SP = K.spr, HD = K.head, rod = GSX_BO.rod[0];
  if (!(x1 - x0 > 20 && x1 - x0 < 90)) return;
  var k = (SP[1] - SP[0]) / (x1 - x0), g0 = rp.geo;
  rp.geo = H("pistol/bo/spring/" + ((g0[0] && g0[0].geo && g0[0].geo.uuid) || "x") + "/" + k.toFixed(3) + "/" + yc.toFixed(2), function () {
    var g = gsxPsMoved(g0, 0, 0, function (x, y, z) { return [SP[0] + (x + ax - x0) * k - ax, rod + (y + ay - yc) * SP[2] - ay, (z + az) * SP[2] - az]; });
    var hd = gsxPart().sdf("steelBright", GSXS.cyl("x", HD[0], HD[1], rod, 0, HD[2], 0.3), 0.08, { lip: 1.3 }).out();
    hd.forEach(function (it) { it.geo.translate(-ax, -ay, -az); });
    return gsxByMat(g.concat(hd));
  });
}
// the parts' own words on the Bodyguard 380 (S&W's page: "internal hammer double action", a manual thumb safety, black
// stainless sights, 6 rounds; the photographs: a take-down lever, no accessory rail, two pins). The platform's words
// for a striker pistol are wrong on it.
var GSX_BOW = {
  slide: [", cocks the striker and", " and"],
  frame: ["Grip, trigger guard and accessory rail are moulded in one piece.", "Grip and trigger guard are moulded in one piece; the three controls sit in a raised band on the left."],
  striker: ["Firing pin", "Spring-loaded firing pin in the slide, struck by the internal hammer."],
  "rear-sight": [null, "Rear notch of S&W's black stainless steel sights, drift adjustable in its dovetail."],
  "front-sight": [null, "Front blade of S&W's black stainless steel sights. Centre it in the rear notch, level across the top."],
  "slide-lock": ["Take-down lever", "Turned down, it lets the slide run forward off the frame."],
  "frame-pins": [null, "Two hollow steel pins through the frame that hold the parts inside it."],
  magazine: [null, "S&W's 6-round single-stack magazine, here with its finger-rest base pad."],
  trigger: [null, "S&W's double-action-only trigger: every pull draws the internal hammer back and lets it fall."],
  "trigger-bar": [null, "Links the trigger to the internal hammer: the pull draws the hammer back until it slips free and falls."],
  "trigger-housing": ["Fire control housing", "Holds the internal hammer at the back of the frame, under the slide."]
};
function gsxBoWords(P) {
  var W = GSX_BOW;
  P.forEach(function (p) {
    if (!p) return;
    var w = W[p.key];
    if (!w) return;
    if (p.key === "slide" || p.key === "frame") { if (typeof p.blurb === "string") p.blurb = p.blurb.replace(w[0], w[1]); return; }
    if (w[0]) p.name = w[0];
    p.blurb = w[1];
    if (p.key === "trigger") p.gsxOwnBlurb = true;
  });
}
// test hook (automated browsers only)
try { if (typeof window !== "undefined" && typeof navigator !== "undefined" && navigator.webdriver) window.__gsxBoFr = { FR: GSX_BOFR, frame: gsxBoFrame, sdf: gsxBoFrSdf, body: gsxBoFrBody, band: gsxBoBand, tag: gsxBoFrTag, PT: GSX_BOPT, trigger: gsxBoTrigger, thumb: gsxBoThumb, stop: gsxBoStop, takedown: gsxBoTakedown, release: gsxBoRelease, pins: gsxBoPins, pad: gsxBoPad, fr: function (t) { try { var f = pT(t); return f && f.id; } catch (e) { return String(e); } } }; } catch (e) {}
