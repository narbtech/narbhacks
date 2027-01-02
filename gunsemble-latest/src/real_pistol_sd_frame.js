// Gunsemble photoreal pass, S&W SD9 VE and SD40 VE: S&W's polymer frame (the slide: real_pistol_sd.js), traced from
// S&W's right photograph of the SD9 VE, item 123903 (6.742 px/mm, the gun's own silhouette from the photograph's cut-out
// edge), its left one for the left side's parts, its top one for the widths: 27.8 mm across behind x 100 (the frame
// shows past the slide there), the dust cover ahead of it under the slide's sides. The beavertail is round in plan (the
// top photograph's outline: 25.6 mm across 2 mm from its end, 27.4 at 5 mm). The grip's foot is square to the
// magazine, 17.8 degrees off upright (the right photograph: the gap over the base pad falls 0.32 mm per mm forward).
// Moulded as S&W moulds it: an outlined panel of coarse stipple on each side of the grip with the round logo plate at
// its foot (drawn plain: S&W's logo is not drawn), pyramid checkering on the front and back straps, a stippled oval on
// each side of the dust cover, an outlined panel along the right side over the trigger, the slide stop's pocket on the
// left, the rail with a groove along each side and two cross slots. The SD40 VE's frame (item 123403) is the same:
// its right, left and top photographs laid on the SD9's by their outlines overlap 99.5 per cent, with the panels,
// bands, ovals, release, slide stop and base pad in the same places.
var GSX_SDFR = {
  cals: { 9: 1, 40: 1 }, top: -11.6, F: 178.25, hwU: 13.9, hwD: 12.3, hwG: 14.0, hwT: 6.4, wT: [100, 106],
  // the side outline (mm from the foot of the slide's rear face, up from the bore): front top, rear top, the beavertail
  // and its underside into the web, the back strap, the heel, the foot over the base pad, the front strap's lip and the
  // front strap, up the guard's rear inside wall, along the top of its opening, over its front post, the rail's foot,
  // the front's lower chamfer
  out: [[178.25, -11.6, "c"], [0.6, -11.6, "c"],
    [0.25, -12.4], [-0.8, -13.0], [-1.8, -15.0], [-2.2, -17.0], [-2.28, -19.6], [-2.0, -20.6], [-1.2, -21.7], [0.5, -23.0], [2.0, -23.5], [6.6, -24.0], [9.9, -24.6], [12.6, -25.6], [15.5, -27.7], [18.2, -30.8], [19.4, -33.0], [20.0, -35.2], [20.05, -38.5], [19.7, -41.9],
    [18.9, -44.0], [17.3, -47.7], [15.5, -51.7], [13.0, -56.1], [10.8, -60.6], [9.0, -64.4], [7.5, -68.3], [5.8, -72.6], [4.4, -76.3], [2.9, -80.4], [1.6, -84.4], [0.4, -88.5], [-0.5, -91.8], [-1.3, -95.0], [-2.0, -98.3], [-2.45, -101.2], [-2.55, -104.0], [-2.5, -106.9],
    [-2.2, -108.2], [-1.3, -109.0], [1.3, -110.3], [4.6, -111.6], [5.9, -111.8, "c"], [6.6, -111.2], [6.9, -106.0, "c"],
    [9.7, -106.8], [47.6, -118.8, "c"], [49.3, -118.4], [50.0, -117.4], [49.5, -116.0], [49.0, -114.0], [49.1, -111.0], [49.8, -108.8],
    [51.3, -104.8], [53.0, -100.2], [54.5, -95.3], [55.8, -91.4], [57.1, -87.0], [58.3, -83.4], [59.4, -79.6], [60.5, -76.3], [61.4, -73.3], [62.2, -69.8], [63.0, -67.4], [63.4, -65.3],
    [66.5, -60.5], [68.8, -58.6], [72.5, -56.3], [74.93, -53.95], [73.9, -53.13], [72.48, -51.8], [71.45, -49.85], [70.75, -47.05], [70.75, -43.8], [71.4, -40.9], [72.8, -37.6], [75.9, -34.2], [78.5, -33.0], [83.0, -32.2], [90.0, -31.8], [96.4, -31.7], [104.8, -31.7], [107.2, -32.3], [109.4, -33.6], [111.2, -35.2], [112.4, -37.3],
    [114.8, -35.6], [118.0, -33.6], [121.6, -32.3], [124.4, -30.6], [126.2, -30.3], [129.4, -30.0],
    [141.8, -29.7], [150.2, -29.6], [160.7, -29.2], [170.8, -29.0], [174.1, -27.8], [175.1, -27.1], [176.0, -26.0], [178.1, -20.0, "c"], [178.1, -16.2], [178.3, -15.2]],
  // the trigger guard: its outer outline (closed inside the frame) and its opening (the right photograph's hole, the
  // trigger taken out of it: the opening's top behind the trigger runs on to the trigger's slot)
  gO: [[63.4, -65.3, "c"], [64.5, -64.4], [65.1, -63.6], [66.7, -61.9], [68.3, -60.9], [70.1, -60.15], [72.0, -59.9], [75.3, -60.0], [81.8, -60.7], [88.0, -61.5], [99.6, -61.6], [104.4, -61.5], [107.0, -60.9], [109.6, -59.7], [111.5, -58.4], [113.1, -56.7], [114.2, -55.2], [115.0, -53.5], [115.9, -50.6], [117.7, -44.9], [118.6, -41.9], [118.9, -40.4], [121.3, -33.6], [122.6, -31.8], [124.4, -30.6, "c"], [110.0, -30.6, "c"], [68.0, -40.0, "c"]],
  gI: [[75.9, -34.2, "c"], [78.5, -33.0], [83.0, -32.2], [90.0, -31.8], [96.4, -31.7], [104.8, -31.7], [107.2, -32.3], [109.4, -33.6], [111.2, -35.2], [112.4, -37.3], [113.0, -39.2], [113.1, -42.0], [112.7, -44.4], [110.7, -50.65], [109.3, -53.8], [107.3, -55.7], [104.8, -57.0], [100.6, -57.4], [88.9, -57.5], [85.9, -57.15], [82.4, -56.6], [79.15, -55.7], [75.0, -53.8], [73.95, -53.0], [72.6, -51.7], [71.6, -49.8], [70.9, -47.1], [70.75, -43.8], [71.4, -40.9], [72.8, -37.6], [73.5, -36.6]],
  // the grip's foot (square to the magazine) and the magazine's front line through ml (grip coordinates)
  foot: [[6.9, -106.0], [47.6, -118.8]], ml: [46.0, -117.0], ang: 17.8,
  // the magazine well (e back from the magazine's front line: from, to; half width; rounding) and the channels: under
  // the slide (x from, to, floor, half width), for the recoil spring and the slide's chin (x from, floor, half width),
  // the trigger's slot (x from, to, y from, to, half width)
  well: [-0.3, 33.0, 11.3, 2.5], ch: [1.5, 128, -20.0, 7.6], rsp: [104, -19.6, 5.4], tsl: [74, 97, -40, -20, 3.6],
  // the rail (the right photograph, read by brightness and by where the frame's fine grain stops): a smooth channel
  // along each side under the dust cover's face, its rear end ramped (y bottom, top; depth; x where the ramp starts and
  // ends), a narrow ledge, a smooth groove (y bottom, top; depth; x from), the lip; two cross slots of Picatinny width
  // (x from, to at the near side: the far side shows through 2 mm further back; top)
  rc: { y: [-23.85, -19.35], d: 0.9, x: [126.3, 129.8] }, rgv: { y: [-26.45, -24.8], d: 0.7, x: 127.3 },
  slots: [[152.1, 157.2], [162.0, 167.2]], slotTop: -27.3,
  // the grip's panels (both sides alike: the right photograph's outlined panel, its outline groove w wide, d deep), the
  // logo plate (centre, radius; its rim groove)
  // (the rim traced along its light ridge in the right photograph, a point a millimetre or so)
  pan: { pts: [[33.6, -47.75], [36.0, -47.4], [38.6, -47.9], [41.2, -49.5], [45.0, -52.8], [49.9, -56.2], [51.6, -57.9], [52.5, -60.0],
    [52.4, -62.5], [51.9, -65.2], [49.3, -75.0], [46.6, -83.6], [43.9, -92.2], [41.8, -97.9], [40.5, -101.3], [39.0, -104.0], [37.5, -105.5],
    [35.6, -106.6], [33.0, -107.0], [29.0, -106.35], [25.0, -105.1], [17.0, -102.4], [15.2, -101.4], [13.6, -99.8], [12.4, -97.6], [11.9, -95.1],
    [12.1, -93.0], [12.6, -91.0], [14.2, -86.2], [16.7, -79.6], [18.5, -74.9], [20.3, -70.2], [22.8, -64.7], [26.2, -57.4], [28.6, -53.0],
    [30.1, -50.3], [31.7, -48.8]], w: 0.45, d: 0.35 },
  // the medallion (centre, its edge's radius, its inner ring's): drawn plain. Both photographs, brightness against
  // radius about the centre that gives the sharpest rings (right: 20.85, -94.55): a dark groove at 5.65, a bright
  // raised ring from 5.9 to 6.45, a dark line at 6.6; along the panel's border a bright line 0.4 wide between two dark
  // ones 0.85 apart (averaged along the front and rear runs, both photos), so a raised bead
  logo: [20.9, -94.6, 6.45, 5.45],
  // the faces' fine stipple (pitch, strength on the grip, strength above it and on the guard: the photo's roughness
  // over brightness is 0.22 to 0.3 on the grip, 0.12 to 0.13 on the dust cover, round the slide stop and on the
  // guard's bar; the render's then the same)
  stip: [0.4, 0.28, 0.15],
  bead: { prof: [[-0.5, -0.12], [-0.42, 0.04], [-0.3, 0.18], [-0.18, 0.24], [0.18, 0.24], [0.3, 0.18], [0.42, 0.04], [0.5, -0.12]],
    disc: 0.12, ring: [5.9, 6.45, 0.22] },
  // the straps' checkered bands: the back strap's from its edge to xb + bw, from y0 down; the front strap's from its
  // edge back by fw (top, foot), from y0 to y1; each band outlined by a fine groove, its inner corners round (rc)
  bs: { bw: 6.3, y0: -34.6, rc: 4.8, y1: -99.9, rc1: 2.5 }, fs: { fw: [5.6, 4.1], y0: -65.4, y1: -111.2, rc: 2.0 }, sg: { w: 0.35, d: 0.25 },
  // the stippled ovals on the dust cover (centre, half lengths; right, left: the right photograph's, whose map holds
  // best), sunk 0.3
  ov: { R: [117.0, -20.0, 8.55, 5.8], L: [117.0, -20.0, 8.55, 5.8], d: 0.3 },
  // the outlined panel along the right side over the trigger: its fine groove's centre line (x of its round ends' tips,
  // y of its bottom and top runs; the right photograph's dark lines, 2 px wide: the ends' tips at 21.4 and 82.4, the
  // runs at -19.28 and -15.07), the groove 0.3 wide. Too fine to mesh (it showed as dashes), the surface shader draws
  // it where the stipple's angle slot is -20 (real_render.js holds the same numbers)
  rt: [21.4, 82.4, -19.28, -15.07, 0.3],
  // the slide stop's pocket on the left (outline), the take-down tabs' slots (outline, both sides)
  // (the left photograph, its map corrected by the pins through the frame that both photographs show: x 0.5 to 0.9
  // further forward, y 0.5 lower here)
  sp: [[41.8, -11.6, 0], [70.2, -11.6, 0], [70.2, -19.6, 2.5], [67.7, -22.1, 2.5], [44.3, -22.1, 2.5], [41.8, -19.6, 2.5]], spD: 1.0,
  // the slide stop's lever in the pocket (outline; its face 1.55 proud of the frame's: the top photograph), three
  // grooves along it (x from, to; y), the tooth up into the slide's notch (x from, to)
  stop: { pl: [[43.2, -12.75, 1.2], [68.4, -12.75, 1.2], [68.4, -19.4, 1.6], [43.2, -19.4, 1.6]], out: 1.55, gr: [[46.2, 56.9, -13.8], [45.5, 65.6, -15.8], [45.5, 65.6, -17.5]], tooth: [58.6, 69.4] },
  // the magazine release: S&W's checkered button on the left (outline, 1.0 proud, in a hole 0.25 round it); its
  // flat end on the right, flush (centre, angle in degrees, half length, half width, corner radius), a line along it
  rel: { btn: [[70.2, -52.24], [68.1, -50.22], [64.0, -49.85], [61.66, -50.75], [60.92, -52.54], [61.66, -54.91], [64.59, -56.69], [68.1, -57.28], [69.86, -55.5]],
    up: 1.0, gap: 0.25, pill: [62.3, -52.1, -11.7, 8.45, 3.8, 3.0] },
  td: [[102.9, -15.1, 0.4], [105.5, -16.0, 0.4], [103.2, -24.1, 0.4], [100.3, -23.5, 0.4]], tdD: 2.0,
  // the beavertail's plan: its end (x at the middle), half widths from the top photograph's outline (x, half width),
  // used behind x and over y
  bt: { tip: -2.45, pl: [[-2.3, 1.5], [-0.84, 8.4], [0.63, 11.4], [2.1, 12.8], [3.6, 13.4], [5.0, 13.7], [6.5, 13.85]], x: 20, y: -26 },
  // pins through the frame (x, y; the hole's radius at the face, countersunk to the pin's): both photographs agree
  P: [[10.05, -17.55], [92.9, -19.93]], Pr: [1.9, 1.3],
  // S&W's two-piece trigger (the right photograph's hole round it, both photographs for its pins): its outline up
  // into the frame's slot, the split between its upper piece and its hinged blade, the pins through the upper piece
  // (x, y, radius), on the left only a round boss on the upper piece and a pin in the blade
  trg: { pts: [[75.9, -24.0, "c"], [75.88, -34.19, "c"], [77.22, -35.38, "c"], [77.22, -35.82, "c"], [75.73, -37.16, "c"], [75.88, -37.45, "c"], [77.81, -37.9],
    [78.85, -38.34], [79.59, -38.34], [80.63, -38.94], [80.93, -40.42], [80.93, -42.49], [81.22, -42.94], [81.67, -43.09], [81.96, -44.13], [83.15, -46.35],
    [84.04, -47.54], [85.82, -49.32], [88.64, -51.39], [89.53, -53.32], [90.12, -53.92], [91.16, -53.92], [92.35, -53.03], [94.87, -53.17], [95.61, -52.73],
    [96.05, -51.99], [96.05, -51.54], [95.61, -50.95], [93.83, -50.65], [92.2, -50.06], [89.82, -48.43], [88.34, -46.94], [87.75, -46.05], [86.56, -43.24],
    [86.12, -41.31], [86.41, -40.12], [86.86, -39.68], [87.6, -38.05], [88.49, -36.71], [90.71, -34.63], [92.94, -33.3], [95.61, -32.56], [96.35, -31.67, "c"],
    [96.35, -24.0, "c"]], w: 3.0, split: [[82.0, -43.43], [86.17, -42.98]], pins: [[86.76, -33.84, 0.98], [84.39, -41.7, 0.68]], pinL: [84.46, -46.33, 0.77],
    bossL: [83.58, -37.2, 1.57] },
  // the take-down lever's tabs, one in each slot: 0.3 inside the slot's walls, 0.6 under the face, five ribs across
  // the upper half (along the slot from its middle; parallel to its top edge), the lower half 1.0 under the face
  tdr: [3.7, 2.85, 2.0, 1.15, 0.3],
  // the magazine turned from the platform's lean to S&W's 17.8 degrees about the top of its front (degrees, pivot,
  // then moved), what stood below the frame's foot flattened onto it; S&W's base pad (the right photograph's outline,
  // 0.22 under the foot; half width from the top-back photograph: a little inside the frame's sides)
  mag: { rot: 2.7, piv: [72.2, -15.0], d: [6.05, 0], flat: [[6.9, -105.4], [47.6, -118.2]], foot: [7.9, 48.4, 12.4] },
  pad: [[7.6, -106.45, 0.3], [7.7, -112.6, 1.0], [47.0, -125.45, 1.5], [48.8, -124.0, 0.8], [48.8, -119.4, 0.3]], padW: 12.9
};
// the grip's coordinates: e back from the magazine's front line (ang off upright, through ml)
function gsxSdE(x, y) { var Q = GSX_SDFR, a = Q.ang * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return -(x - Q.ml[0]) * c + (y - Q.ml[1]) * s; }
// whether a build gets S&W's frame: an SD VE on its factory frame with no magwell or base plate of another make
function gsxSdFrTag(t) {
  var id = t && t.firearmId;
  if (!id || !GSX_SD.ids[id] || !GSX_SDFR.cals[GSX_SD.ids[id]]) return "";
  try { var f = pT(t); if (!f || !/^pf-fr-full/.test(f.id)) return ""; } catch (e) { return ""; }
  var pk = t.picks || {};
  return pk.baseplate || pk.magwell ? "" : "sd" + GSX_SD.ids[id] + "/";
}
// x along an outline's run of points at height y (the straps' edges), by straight pieces
function gsxSdRunX(pts, y) {
  for (var i = 0; i < pts.length - 1; i++) {
    var a = pts[i], b = pts[i + 1];
    if ((y <= a[1] && y >= b[1]) || (y >= a[1] && y <= b[1])) return a[0] + (b[0] - a[0]) * (y - a[1]) / ((b[1] - a[1]) || 1e-9);
  }
  return null;
}
// the frame's body: the side outline extruded to its widths with its edges rounded. Behind x 20 and over the web the
// sides are the beavertail's plan outline (a true distance in plan, so its round end keeps a sound field: a width that
// falls to nothing over 2 mm gave the mesher wild points there)
function gsxSdFrBody() {
  var Q = GSX_SDFR, S = GSXS, SH = S.shape(gsxCurve(Q.out, true, 0.4), 0.25), F0 = Q.foot, BT = Q.bt;
  var foot = function (x) { return F0[0][1] + (x - F0[0][0]) * (F0[1][1] - F0[0][1]) / (F0[1][0] - F0[0][0]); };
  var wf = S.bake2(SH, function (x, y) {
    var w = Q.hwU - (Q.hwU - Q.hwD) * gsxSs(Q.wT[0], Q.wT[1], x);
    if (y < -26) w += (Q.hwG - w) * gsxSm((-26 - y) / 8);
    return w;
  });
  var rf = S.bake2(SH, function (x, y) {
    var r = 0.6 + (2.5 - 0.6) * gsxSs(-12.5, -18, y);
    if (x > 123) r = Math.min(r, 1.0);
    if (y > -27 && r < 3.0) r += (3.0 - r) * (1 - gsxSs(7, 11, x));
    var g = gsxSm((-30 - y) / 10);
    if (g > 0) {
      var rg = 6.5, dB = y - foot(x);
      if (dB < 6) rg = Math.min(rg, 1.5 + (rg - 1.5) * gsxSm((dB - 0.5) / 5.5));
      r += (rg - r) * g;
    }
    var gw = gsxSs(64, 68, x) * gsxSs(-58, -54, y);
    if (gw > 0 && r > 2.0) r += (2.0 - r) * gw;
    return r;
  });
  // the plan outline (x, z): its round end, then straight at the frame's half width
  var pl = BT.pl, P2 = [[BT.tip, 0]].concat(pl.map(function (p) { return [p[0], p[1]]; }));
  P2.push([pl[pl.length - 1][0] + 1.5, Q.hwU, "s"], [40, Q.hwU, "c"], [40, -Q.hwU, "cs"], [pl[pl.length - 1][0] + 1.5, -Q.hwU]);
  for (var k = pl.length - 1; k >= 0; k--) P2.push([pl[k][0], -pl[k][1]]);
  var PL = S.shape(gsxCurve(P2, true, 0.3), 0.2), wm = Math.max(Q.hwU, Q.hwG, Q.hwD) + 0.3;
  return { f: function (x, y, z) {
    var d2 = SH.d(x, y), rr = rf(x, y), g;
    if (x < BT.x && y > BT.y) g = PL.d(x, z);
    else { var ww = wf(x, y); if (rr > ww) rr = ww; g = Math.abs(z) - ww; }
    var qx = d2 + rr, qy = g + rr, ox = Math.max(qx, 0), oy = Math.max(qy, 0);
    return Math.min(Math.max(qx, qy), 0) + Math.sqrt(ox * ox + oy * oy) - rr;
  }, b: [SH.b[0], SH.b[1], -wm, SH.b[2], SH.b[3], wm] };
}
function gsxSdFrame(t) { var R = gsxSdFrSdf(); return gsxByMat(gsxPart().sdf("frame", R.f, 0.55, { lip: 1.3, tex: R.tex }).out().concat(gsxSdRim())); }
// a profile swept along a closed outline on a flat side face: P the outline's points (x, y), prof [across (out +),
// height over the face] points, zf the face's half width, side +1 right, -1 left
function gsxSdSweep(P, prof, zf, side) {
  var n = P.length, m = prof.length, pos = [], nor = [], idx = [], A = 0, i, k;
  for (i = 0; i < n; i++) { var a = P[i], b = P[(i + 1) % n]; A += a[0] * b[1] - b[0] * a[1]; }
  var o = A > 0 ? 1 : -1;
  var pn = prof.map(function (p, j) { var a = prof[Math.max(j - 1, 0)], b = prof[Math.min(j + 1, m - 1)], ds = b[0] - a[0], dh = b[1] - a[1], L = Math.sqrt(ds * ds + dh * dh); return [-dh / L, ds / L]; });
  for (i = 0; i < n; i++) {
    var p0 = P[(i + n - 1) % n], p1 = P[(i + 1) % n], tx = p1[0] - p0[0], ty = p1[1] - p0[1], L = Math.sqrt(tx * tx + ty * ty) || 1;
    tx /= L; ty /= L;
    var nx = o * ty, ny = -o * tx;
    for (k = 0; k < m; k++) {
      pos.push(P[i][0] + nx * prof[k][0], P[i][1] + ny * prof[k][0], side * (zf + prof[k][1]));
      nor.push(nx * pn[k][0], ny * pn[k][0], side * pn[k][1]);
    }
  }
  for (i = 0; i < n; i++) for (k = 0; k < m - 1; k++) {
    var a0 = i * m + k, a1 = a0 + 1, b0 = ((i + 1) % n) * m + k, b1 = b0 + 1;
    if (side * o > 0) idx.push(a0, a1, b0, a1, b1, b0); else idx.push(a0, b0, a1, a1, b0, b1);
  }
  var g = new pt.BufferGeometry();
  g.setAttribute("position", new pt.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new pt.Float32BufferAttribute(nor, 3));
  g.setIndex(idx); g.computeBoundingBox(); g.computeBoundingSphere();
  return g;
}
// the panel's raised border and the plain medallion (its disc and raised ring) on both sides
function gsxSdRim() {
  var Q = GSX_SDFR, w = Q.hwG, B = Q.bead, LG = Q.logo, R = B.ring, out = [], P = gsxCurve(Q.pan.pts, true, 0.25);
  [1, -1].forEach(function (s) {
    var mz = function (pr) { return s > 0 ? pr : pr.map(function (p) { return [-p[0], p[1]]; }).reverse(); };
    var disc = [[w - 0.1, 0], [w - 0.1, LG[3] - 0.05], [w + 0.06, LG[3] - 0.07], [w + B.disc, LG[3] - 0.2], [w + B.disc, 0]];
    var ring = [[w - 0.1, R[0] - 0.02], [w - 0.1, R[1] + 0.02], [w + R[2] - 0.08, R[1]], [w + R[2], R[1] - 0.12], [w + R[2], R[0] + 0.12], [w + R[2] - 0.08, R[0]], [w - 0.1, R[0] - 0.02]];
    out = out.concat(new U().add("frame", gsxSdSweep(P, B.prof, w, s), gsxTurnZ(mz(disc), LG[0], LG[1], 72), gsxTurnZ(mz(ring), LG[0], LG[1], 96)).build());
  });
  return out;
}
// the frame's field and its texture callback
function gsxSdFrSdf() {
  var Q = GSX_SDFR, S = GSXS, c = Q.top, F = Q.F;
  var guard = S.extrude(S.shape(gsxCurve(Q.gO, true, 0.4), 0.25), Q.hwT, 2.2);
  var frame = S.blend(1.0, gsxSdFrBody(), guard), fr00 = frame;
  // ---- cuts
  var cuts = [], W = Q.well;
  cuts.push({ f: function (x, y, z) {
    var e = gsxSdE(x, y), de2 = Math.max(W[0] - e, e - W[1]) + W[3], dz = Math.abs(z) - W[2] + W[3], oe = Math.max(de2, 0), oz = Math.max(dz, 0);
    return Math.max(Math.sqrt(oe * oe + oz * oz) + Math.min(Math.max(de2, dz), 0) - W[3], -24 - y);
  }, b: [-8, -125, -W[2] - 2, 60, -22, W[2] + 2] });
  var CH = Q.ch, RS = Q.rsp, TS = Q.tsl;
  cuts.push(S.box(CH[0], CH[1], CH[2], c + 6, -CH[3], CH[3], 0.6), S.box(RS[0], F + 6, RS[1], c + 6, -RS[2], RS[2], 0.5));
  cuts.push(S.box(TS[0], TS[1], TS[2], TS[3], -TS[4], TS[4], 0.5));
  // the guard's opening, through
  var GI = S.shape(gsxCurve(Q.gI, true, 0.3), 0.2);
  cuts.push({ f: function (x, y, z) { return GI.d(x, y); }, b: [GI.b[0] - 0.5, GI.b[1] - 0.5, -16, GI.b[2] + 0.5, GI.b[3] + 0.5, 16] });
  // recesses: rec(points, side, depth, rounding, the surface's half width there)
  var recS = function (sh, side, d, rd, w) { return S.extrude(sh, 3, rd || 0.5, side * (w + 3 - d)); };
  var rec = function (pts, side, d, rd, w) { return recS(gsxShape(pts, 0, 0.2), side, d, rd, w); };
  cuts.push(rec(Q.sp, -1, Q.spD, 0.5, Q.hwU));
  var RL = gsxSdRel();
  cuts.push({ f: function (x, y, z) { return Math.max(RL.btn.d(x, y) - Q.rel.gap, z + Q.hwG - 2.2); }, b: [RL.btn.b[0] - 1, RL.btn.b[1] - 1, -20, RL.btn.b[2] + 1, RL.btn.b[3] + 1, -Q.hwG + 1.2] });
  cuts.push({ f: function (x, y, z) { return Math.max(RL.pill(x, y) - 0.2, Q.hwG - 1.4 - z); }, b: [RL.c[0] - 11, RL.c[1] - 7, Q.hwG - 2.4, RL.c[0] + 11, RL.c[1] + 7, 20] });
  [1, -1].forEach(function (s) {
    cuts.push(rec(Q.td, s, Q.tdD, 0.4, Q.hwU));
    // the rail's channel (its depth ramped in at the rear) and its groove
    var RC = Q.rc, RG = Q.rgv, w = Q.hwD;
    cuts.push({ f: function (x, y, z) {
      return Math.max(RC.y[0] - y, y - RC.y[1], w - RC.d * gsxSs(RC.x[0], RC.x[1], x) - s * z, RC.x[0] - x);
    }, b: [RC.x[0] - 1, RC.y[0] - 1, s > 0 ? w - RC.d - 1 : -w - 3, F + 3, RC.y[1] + 1, s > 0 ? w + 3 : -w + RC.d + 1] });
    cuts.push({ f: function (x, y, z) { return Math.max(RG.y[0] - y, y - RG.y[1], w - RG.d - s * z, RG.x - x); },
      b: [RG.x - 1, RG.y[0] - 1, s > 0 ? w - RG.d - 1 : -w - 3, F + 3, RG.y[1] + 1, s > 0 ? w + 3 : -w + RG.d + 1] });
  });
  Q.slots.forEach(function (sl) { cuts.push(S.box(sl[0], sl[1], -34, Q.slotTop, -16, 16, 0.25)); });
  // the pins' holes, countersunk at the faces (45 degrees, from the pin's radius 0.6 under the face)
  Q.P.forEach(function (n) {
    cuts.push({ f: function (x, y, z) { return (Math.hypot(x - n[0], y - n[1]) - Q.Pr[1] - 0.05 - Math.max(0, Math.abs(z) - (Q.hwU - (Q.Pr[0] - Q.Pr[1])))) * 0.7071; },
      b: [n[0] - 3, n[1] - 3, -16, n[0] + 3, n[1] + 3, 16] });
  });
  frame = S.sub.apply(null, [frame, 0.35].concat(cuts));
  // ---- the thin cuts that follow the surface: the straps' bands' outline grooves, the ovals sunk
  var fr0 = frame, PN = S.shape(gsxCurve(Q.pan.pts, true, 0.3), 0.15), LG = Q.logo, RT = Q.rt;
  var ovD = function (x, y, z) { var O = z > 0 ? Q.ov.R : Q.ov.L; return (Math.hypot((x - O[0]) / O[2], (y - O[1]) / O[3]) - 1) * Math.min(O[2], O[3]); };
  var gc = [];
  // the straps' checkered bands, each outlined on the grip's side by a fine groove
  var BS = Q.bs, FS = Q.fs, SG = Q.sg, back = Q.out.slice(15, 38), front = Q.out.slice(51, 65);
  var rbox = function (q1, q2, r) { var a1 = q1 + r, a2 = q2 + r, o1 = Math.max(a1, 0), o2 = Math.max(a2, 0); return Math.sqrt(o1 * o1 + o2 * o2) + Math.min(Math.max(a1, a2), 0) - r; };
  var bandB = function (x, y) {
    var xb = gsxSdRunX(back, y); if (xb == null) return 9;
    return { d: y > -67 ? rbox(x - xb - BS.bw, y - BS.y0, BS.rc) : rbox(x - xb - BS.bw, BS.y1 - y, BS.rc1), e: x - xb };
  };
  var bandF = function (x, y) {
    var xf = gsxSdRunX(front, y); if (xf == null) return 9;
    var t2 = Math.max(0, Math.min(1, (FS.y0 - y) / (FS.y0 - FS.y1))), fw = FS.fw[0] + (FS.fw[1] - FS.fw[0]) * t2;
    return { d: rbox(xf - fw - x, Math.max(y - FS.y0, FS.y1 - y), FS.rc), e: xf - x };
  };
  gc.push({ f: function (x, y, z) {
    var B = bandB(x, y), Fr = bandF(x, y), g = 9;
    if (B !== 9 && B.e > 0.8) g = Math.abs(B.d) - SG.w / 2;
    if (Fr !== 9 && Fr.e > 0.8) g = Math.min(g, Math.abs(Fr.d) - SG.w / 2);
    return Math.max(g, -SG.d - fr0.f(x, y, z));
  }, b: [-4, -113, -16, 66, -33, 16] });
  frame = S.sub.apply(null, [frame, 0.12].concat(gc));
  frame = S.sub(frame, 0.35, { f: function (x, y, z) { return Math.max(ovD(x, y, z), -Q.ov.d - fr0.f(x, y, z)); }, b: [103, -28, -16, 132, -12, 16] });
  // ---- S&W's textures: the panels' coarse stipple (off the logo plate), the straps' pyramid checkering, the ovals'
  // stipple
  // S&W's frame is finely stippled all over its faces, the guard's bar a little less, and smooth on the heel's block
  // under a crease a millimetre over the foot line (right photo, roughness of a 2-pixel high-pass over its mean
  // brightness: faces 0.12 to 0.22, the guard's bar 0.13, the heel's block 0.08 like the smooth release end; the
  // crease from (0.5, -102.7) to (5.5, -104.8))
  var Ft = Q.foot, ftY = function (x) { return Ft[0][1] + (x - Ft[0][0]) * (Ft[1][1] - Ft[0][1]) / (Ft[1][0] - Ft[0][0]); };
  var stip = function (x, y) { return x < 7.6 && y < ftY(x) + 1.0 ? null : [1, 0, Q.stip[0], Q.stip[2] + (Q.stip[1] - Q.stip[2]) * gsxSs(-32, -38, y) * (1 - gsxSs(60, 66, x))]; };
  var tex = function (x, y, z, nx, ny, nz) {
    if (y > -12.5) return null;
    if (y < -13 && y > -27 && x > 103 && x < 128 && ovD(x, y, z) < -0.25) return [0, 4.245, 0.6, 1];
    // round the right side's outlined panel, the stipple flagged for the shader's groove (well clear of other zones), a
    // third stronger so the mesh's thinning keeps the zone's border (the shader takes it back; 0.15 * 4 / 3 alone falls
    // just under 0.2, into the class round it)
    if (z > 0 && nz > 0.5 && x > RT[0] - 6 && x < RT[1] + 6 && y > RT[2] - 3.5 && y < RT[3] + 2.5) { var sq = stip(x, y); if (sq) { sq[1] = -20; sq[3] = sq[3] * 4 / 3 + 1e-4; } return sq; }
    if (y > BS.y0 + 0.5) return stip(x, y);
    var m = -PN.d(x, y) - Q.pan.w / 2 - 0.25, ml = Math.hypot(x - LG[0], y - LG[1]) - LG[2] - 0.45;
    if (m > 0 && ml > 0 && Math.abs(nz) > 0.5) return [0, 3.896, 0.75, Math.min(1, m / 0.6, ml / 0.6)];
    // the straps' bands, inside their grooves
    var B = bandB(x, y);
    if (B !== 9 && B.e > -4 && B.d < -SG.w / 2 - 0.15) { var eb = Math.min(1, (-B.d - SG.w / 2 - 0.15) / 0.5); return Math.abs(nz) > 0.6 ? [2, 1.27, 1.3, eb] : [2, 11.57, 1.3, eb]; }
    var Fr = bandF(x, y);
    if (Fr !== 9 && Fr.e > -4 && Fr.d < -SG.w / 2 - 0.15) { var ef = Math.min(1, (-Fr.d - SG.w / 2 - 0.15) / 0.5); return Math.abs(nz) > 0.6 ? [2, 1.27, 1.3, ef] : [2, 11.57, 1.3, ef]; }
    return stip(x, y);
  };
  return { f: frame, tex: tex, base: fr00 };
}
// the release's outlines: the button's (a true distance in the side plane) and the end's on the right
function gsxSdRel() {
  var Q = GSX_SDFR, R = Q.rel, P = R.pill, a = P[2] * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a);
  return { btn: GSXS.shape(gsxCurve(R.btn, true, 0.2), 0.08), c: [P[0], P[1]],
    pill: function (x, y) { var dx = x - P[0], dy = y - P[1], u = Math.abs(dx * ca + dy * sa) - P[3] + P[5], v = Math.abs(-dx * sa + dy * ca) - P[4] + P[5]; return Math.hypot(Math.max(u, 0), Math.max(v, 0)) + Math.min(Math.max(u, v), 0) - P[5]; },
    mid: function (x, y) { var dx = x - P[0], dy = y - P[1]; return { u: dx * ca + dy * sa, v: -dx * sa + dy * ca }; } };
}
// S&W's trigger: the outline extruded, the split across it, ring grooves round its pins (steel, flush)
function gsxSdTrigger() {
  var Q = GSX_SDFR, T = Q.trg, S = GSXS, w = T.w;
  var body = S.extrude(S.shape(gsxCurve(T.pts, true, 0.25), 0.08), w, 0.9);
  var A = T.split[0], B = T.split[1], L = Math.hypot(B[0] - A[0], B[1] - A[1]), nx = -(B[1] - A[1]) / L, ny = (B[0] - A[0]) / L;
  var cuts = [{ f: function (x, y, z) { return Math.abs((x - A[0]) * nx + (y - A[1]) * ny) - 0.09; }, b: [A[0] - 4, A[1] - 3, -w - 1, B[0] + 4, B[1] + 3, w + 1] }];
  var ring = function (c, r, side, d) { return { f: function (x, y, z) { return Math.max(Math.abs(Math.hypot(x - c[0], y - c[1]) - r) - 0.1, w - d - side * z); }, b: [c[0] - r - 1, c[1] - r - 1, side > 0 ? 0 : -w - 1, c[0] + r + 1, c[1] + r + 1, side > 0 ? w + 1 : 0] }; };
  T.pins.forEach(function (n) { cuts.push(ring(n, n[2] + 0.06, 1, 0.35), ring(n, n[2] + 0.06, -1, 0.35)); });
  cuts.push(ring(T.pinL, T.pinL[2] + 0.06, -1, 0.35), ring(T.bossL, T.bossL[2], -1, 0.2));
  body = S.sub.apply(null, [body, 0.08].concat(cuts));
  var b = new U();
  T.pins.forEach(function (n) { b.add("steel", gsxTurnZ([[-(w + 0.02), 0], [-(w + 0.02), n[2]], [w + 0.02, n[2]], [w + 0.02, 0]], n[0], n[1], 20)); });
  b.add("steel", gsxTurnZ([[-(w + 0.02), 0], [-(w + 0.02), T.pinL[2]], [-(w - 1.0), T.pinL[2]], [-(w - 1.0), 0]], T.pinL[0], T.pinL[1], 20));
  return gsxByMat(gsxPart().sdf("polymer", body, 0.12, { lip: 1.3 }).out().concat(b.build()));
}
// the take-down lever's two tabs, each in its slot
function gsxSdTakedown() {
  var Q = GSX_SDFR, T = Q.td, w = Q.hwU, b = new U();
  var bm = [(T[2][0] + T[3][0]) / 2, (T[2][1] + T[3][1]) / 2], tm = [(T[0][0] + T[1][0]) / 2, (T[0][1] + T[1][1]) / 2];
  var L = Math.hypot(tm[0] - bm[0], tm[1] - bm[1]), u = [(tm[0] - bm[0]) / L, (tm[1] - bm[1]) / L], v = [u[1], -u[0]], c = [(tm[0] + bm[0]) / 2, (tm[1] + bm[1]) / 2];
  var W = Math.hypot(T[1][0] - T[0][0], T[1][1] - T[0][1]);
  var at = function (s2, t2) { return [c[0] + u[0] * s2 + v[0] * t2, c[1] + u[1] * s2 + v[1] * t2]; };
  var quad = function (s0, s1, t0, t1, r) { return [at(s0, t0).concat([r]), at(s0, t1).concat([r]), at(s1, t1).concat([r]), at(s1, t0).concat([r])]; };
  var hl = L / 2 - 0.3, hw = W / 2 - 0.3;
  [1, -1].forEach(function (sd) {
    var zz = function (a, b2) { return sd > 0 ? [a, b2] : [-b2, -a]; };
    var up = zz(w - 2.0, w - 0.6), lo = zz(w - 2.0, w - 1.0);
    b.add("black", q(N(quad(-0.2, hl, -hw, hw, 0.3), 0), up[0], up[1], 0.15, 1), q(N(quad(-hl, -0.2, -hw, hw, 0.3), 0), lo[0], lo[1], 0.15, 1));
    var rz = zz(w - 0.7, w - 0.15);
    Q.tdr.forEach(function (s2) { b.add("black", q(N(quad(s2 - 0.2, s2 + 0.2, -hw + 0.1, hw - 0.1, 0.05), 0), rz[0], rz[1], 0.08, 1)); });
  });
  return b.build();
}
// the pins through the frame, their ends down in the countersinks
function gsxSdPins() {
  var Q = GSX_SDFR, b = new U(), h = Q.hwU - (Q.Pr[0] - Q.Pr[1]) - 0.1, r = Q.Pr[1] - 0.05;
  Q.P.forEach(function (n) { b.add("steel", gsxTurnZ([[-h, 0], [-h, r - 0.15], [-h + 0.15, r], [h - 0.15, r], [h, r - 0.15], [h, 0]], n[0], n[1], 22)); });
  return b.build();
}
// S&W's base pad
function gsxSdPad() { var Q = GSX_SDFR; return new U().add("polymer", q(N(Q.pad, 0.2), -Q.padW, Q.padW, 1.3, 3)).build(); }
// the slide stop on the left: the lever in its pocket, its grooves, the tooth up into the slide's notch
function gsxSdStop() {
  var Q = GSX_SDFR, ST = Q.stop, S = GSXS, w = Q.hwU, fl = w - Q.spD, ou = w + ST.out, LV = gsxShape(ST.pl, 0, 0.08);
  var lev = { f: function (x, y, z) { var d = LV.d(x, y), q1 = d + 0.6, q2 = Math.abs(z + (fl + ou) / 2) - (ou - fl) / 2 + 0.6, o1 = Math.max(q1, 0), o2 = Math.max(q2, 0); return Math.sqrt(o1 * o1 + o2 * o2) + Math.min(Math.max(q1, q2), 0) - 0.6; },
    b: [LV.b[0] - 1, LV.b[1] - 1, -ou - 1, LV.b[2] + 1, LV.b[3] + 1, -fl + 1] };
  var T = ST.tooth, tooth = S.box(T[0], T[1], ST.pl[0][1] - 0.5, -10.45, -12.7, -11.2, 0.3);
  var g = ST.gr.map(function (r) { return S.box(r[0], r[1], r[2] - 0.28, r[2] + 0.28, -ou - 1, -ou + 0.45, 0.25); });
  var body = S.sub.apply(null, [S.union(lev, tooth), 0.1].concat(g));
  return gsxPart().sdf("black", body, 0.12, { lip: 1.3 }).out();
}
// the magazine release: the checkered button on the left, standing out of its hole along the frame's own surface;
// the flat end on the right, flush with the frame's surface in its recess, a line along it
function gsxSdRelease() {
  var Q = GSX_SDFR, R = Q.rel, RL = gsxSdRel(), B = gsxSdFrSdf().base, w = Q.hwG;
  var btn = { f: function (x, y, z) { var fb = B.f(x, y, z); return Math.max(RL.btn.d(x, y), fb - R.up, -fb - 2.2, z + w - 3.5); },
    b: [RL.btn.b[0] - 0.5, RL.btn.b[1] - 0.5, -w - 2, RL.btn.b[2] + 0.5, RL.btn.b[3] + 0.5, -w + 3.5] };
  var tex = function (x, y, z, nx, ny, nz) { return nz < -0.45 && RL.btn.d(x, y) < -0.35 ? [2, -0.17, 1.2, Math.min(1, -RL.btn.d(x, y) / 0.6)] : null; };
  var out = gsxPart().sdf("polymer", btn, 0.1, { lip: 1.3, tex: tex }).out();
  var pill = { f: function (x, y, z) { var fb = B.f(x, y, z), m = RL.mid(x, y); return Math.max(RL.pill(x, y), fb, -fb - 1.3, -z, -Math.max(Math.abs(m.v) - 0.09, -fb - 0.3)); },
    b: [RL.c[0] - 10, RL.c[1] - 6.5, w - 3, RL.c[0] + 10, RL.c[1] + 6.5, w + 1] };
  return gsxByMat(out.concat(gsxPart().sdf("polymer", pill, 0.12, { lip: 1.3 }).out()));
}
// S&W's frame parts where the build carries S&W's frame: trigger, take-down tabs, pins, the magazine turned and moved
// into S&W's well under S&W's base pad
function gsxSdFrameParts(P, t) {
  var by = function (k) { for (var i = 0; i < P.length; i++) if (P[i] && P[i].key === k) return P[i]; return null; };
  var cache = function (k, fn) { return H("pistol/sd/fr/" + k, function () { return gsxSdTry(k, fn); }); };
  var put = function (k, geo) { var p = by(k); if (p && geo) p.geo = geo; return p; };
  var uid = function (p) { return (p && p.geo && p.geo[0] && p.geo[0].geo && p.geo[0].geo.uuid) || "x"; };
  var tr = Ko(t, "trigger"); if (!tr || /^gx-tr-factory(-flat)?$/.test(tr.id)) put("trigger", cache("trigger", gsxSdTrigger));
  if (!Ko(t, "controls")) { put("slide-lock", cache("takedown", gsxSdTakedown)); put("slide-stop", cache("stop", gsxSdStop)); }
  put("mag-catch", cache("release", gsxSdRelease));
  put("frame-pins", cache("pins", gsxSdPins));
  var mg = by("magazine"), Q = GSX_SDFR;
  if (mg && mg.geo) {
    var g2 = mg.geo, MG = Q.mag;
    mg.geo = H("pistol/sd/mag/" + uid(mg), function () {
      var g = g2.map(function (it) { var q2 = it.geo.clone(); q2.translate(-MG.piv[0], -MG.piv[1], 0); q2.rotateZ(MG.rot * Math.PI / 180); q2.translate(MG.piv[0] + MG.d[0], MG.piv[1] + MG.d[1], 0); q2.computeBoundingBox(); q2.computeBoundingSphere(); return { mat: it.mat, geo: q2 }; });
      var L0 = MG.flat, line = function (x) { return L0[0][1] + (x - L0[0][0]) * (L0[1][1] - L0[0][1]) / (L0[1][0] - L0[0][0]); };
      var ft = MG.foot, flat = gsxPsMoved(g, 0, 0, function (x, y, z) { var m = line(x); if (y >= m) return [x, y, z]; var xc = Math.min(ft[1], Math.max(ft[0], x)); return [xc, line(xc), Math.min(ft[2], Math.max(-ft[2], z))]; });
      return gsxByMat(flat.concat(gsxSdTry("pad", gsxSdPad) || []));
    });
  }
}
// test hook (automated browsers only)
try { if (typeof window !== "undefined" && typeof navigator !== "undefined" && navigator.webdriver) window.__gsxSdFr = { FR: GSX_SDFR, frame: gsxSdFrame, trigger: gsxSdTrigger, takedown: gsxSdTakedown, stop: gsxSdStop, release: gsxSdRelease, rel: gsxSdRel, pins: gsxSdPins, pad: gsxSdPad, sdf: gsxSdFrSdf, body: gsxSdFrBody, tag: gsxSdFrTag, E: gsxSdE }; } catch (e) {}
