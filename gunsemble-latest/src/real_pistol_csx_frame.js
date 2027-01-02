// Gunsemble photoreal pass, S&W CSX (item 12615): S&W's aluminium frame with its polymer back strap, and the parts in
// it (its slide, barrel and sights: real_pistol_csx.js), traced from S&W's photographs of the gun at their true scale,
// in the slide's mm (the right one read as px = 181.1 + 6.73x, py = 250.0 - 6.73y, the left one as px = 899.1 - 6.712x,
// py = 265.8 - 6.712y; their cut-out edges agree within 0.3 mm all round): the outline, the guard's opening and the
// trigger's window from the cut-out edges; the stippled panels from where both photographs are grainy (their high-pass
// energy: 7 to 13 on the panels, 1 on the plain metal); the levers, the release and the pins from the photographs with
// a millimetre grid laid on them; the beavertail's plan and how far the levers stand out from the E-Series' top one
// (7.92 px/mm); the widths from S&W's specification sheet (1.01 in without the controls, 1.12 in with them). As S&W
// makes it: the plain aluminium frame with no rail, the palm-swell back strap (stippled on its wings, which reach
// round the grip's back as far as the oval's edge, and on its back), the front strap's finer panel, each edged by a
// dark joint; the beavertail cupped round the hammer's channel, the back strap's top its rear lip. The text and the
// code on the right are not drawn.
var GSX_CSXFR = {
  // the frame's top under the slide (both photographs: the slide's foot at -10.7, then a dark band to -12.1 where the
  // frame's side is lit: its top edge in the slide's shadow); its front (the dust cover's: the block under the muzzle
  // ahead of it is the slide's chin, on all three guns' side photographs as bright as the slide)
  top: -11.0, F: 124.0,
  // half widths: under the slide (hidden by the slide's 11.5 in the top photograph), the grip (S&W: 1.01 in), the grip
  // at its foot, the guard's bar and the walls round the trigger (no photograph shows them from above; the front
  // three-quarter ones show the guard a third of the grip's width and the frame's side curving in to the trigger)
  hwU: 11.3, hwG: 12.8, hwF: 12.4, hwT: 5.2,
  // the side outline (the right photograph's cut-out edge; the left one's within 0.3), the guard left out: the top under
  // the slide, the ears either side of the hammer standing behind the slide (both photographs' cut-out edges read
  // every 0.5 mm: 0.17 behind the slide's rear face from -4.75 down to -7.5, then leaning back to 2.0 behind its foot
  // at the frame's top; the top one: lit strips 9 to 11 out at x -5.5 to -7), their fronts inside the slide, the beavertail and the web under it, the back strap, the back strap's heel and the frame's foot over the
  // magazine, the front strap, up the trigger window's rear edge (the dark line behind the trigger, less 0.15), over the
  // guard's opening, the dust cover's foot and its front's lower corner rising round to the chin (all three guns' side
  // photographs: from 121.2 at -24.0 to 124.0 at -21.4)
  out: [[124.0, -11.0, "c"], [-4.1, -11.0, "c"], [-2.6, -4.75, "c"], [-3.81, -4.75, "c"], [-3.87, -5.0], [-4.02, -5.5], [-4.13, -6.0],
    [-4.23, -6.5], [-4.35, -7.0], [-4.5, -7.5], [-4.89, -8.0], [-5.15, -8.5], [-5.43, -9.0], [-5.74, -9.5], [-6.15, -10.0], [-6.6, -10.5],
    [-7.11, -11.0], [-7.68, -11.5], [-8.5, -11.9], [-10.2, -12.6], [-12.8, -13.3], [-15.4, -13.9], [-19.0, -14.4],
    [-22.5, -14.8], [-23.7, -15.7], [-24.3, -17.2], [-24.0, -18.6], [-23.2, -19.8], [-22.2, -20.4], [-19.5, -20.8], [-16.9, -21.0], [-14.8, -21.7],
    [-12.7, -22.7], [-10.2, -24.5], [-8.1, -26.8], [-6.8, -29.0], [-5.7, -31.6], [-5.3, -33.7], [-5.1, -35.7], [-5.4, -38.9], [-6.0, -40.9],
    [-6.9, -43.0], [-8.1, -45.0], [-9.3, -46.7], [-10.3, -48.8], [-11.5, -50.7], [-12.6, -52.7], [-13.6, -54.5], [-14.5, -56.5], [-15.5, -58.5],
    [-16.3, -60.5], [-17.2, -62.6], [-18.2, -64.7], [-18.7, -66.8], [-19.4, -68.9], [-20.1, -71.0], [-20.7, -73.0], [-21.3, -75.1], [-21.6, -77.2],
    [-22.1, -79.3], [-22.4, -81.3], [-22.5, -83.4], [-22.4, -85.5], [-22.2, -87.2], [-21.8, -89.0], [-21.3, -89.8], [-20.5, -90.1, "c"],
    [-14.2, -90.1], [-13.1, -89.0], [-11.9, -86.7, "c"], [27.8, -89.95, "c"], [28.6, -89.1], [29.3, -87.0], [30.2, -85.1], [31.0, -83.0],
    [31.7, -80.9], [32.1, -78.8], [32.9, -76.9], [33.6, -74.8], [34.4, -72.7], [35.0, -70.7], [35.7, -68.6], [36.3, -66.5], [36.9, -64.4],
    [37.6, -62.3], [38.1, -60.2], [38.5, -58.2], [38.8, -56.1], [38.9, -55.0], [39.3, -53.8], [40.0, -52.5], [40.9, -51.0], [42.0, -49.9],
    [43.3, -49.0], [45.0, -48.1], [46.8, -47.6], [48.5, -47.3], [50.6, -46.4], [52.4, -45.6, "c"], [51.3, -44.6], [50.4, -43.5], [49.15, -42.0],
    [48.25, -40.0], [48.2, -38.0], [48.2, -36.0], [48.65, -34.0], [49.3, -32.0], [50.25, -30.0], [51.7, -28.0], [53.6, -26.5], [54.9, -24.8],
    [55.6, -24.3, "c"], [121.2, -24.0], [122.2, -23.75], [123.0, -23.2], [123.6, -22.4], [124.0, -21.4, "c"]],
  // the guard's outer edge (from the dust cover's foot round the front and the bar into the front strap) and its opening
  // with the trigger's window behind it (the right photograph's opening; the left one's within 0.3)
  gO: [[52.0, -23.5, "c"], [93.1, -23.5, "c"], [93.1, -24.0], [92.0, -24.4], [91.0, -24.9], [90.0, -25.5], [89.1, -25.9], [88.2, -26.7],
    [87.4, -27.6], [86.7, -28.4], [86.2, -29.4], [85.8, -30.4], [85.3, -31.4], [85.0, -32.5], [84.6, -33.5], [84.3, -34.5], [84.0, -35.6],
    [83.7, -36.6], [83.3, -37.7], [83.0, -38.7], [82.7, -39.8], [82.4, -40.8], [81.9, -41.8], [81.6, -42.9], [81.2, -43.9], [80.6, -45.0],
    [80.0, -45.8], [79.3, -46.7], [78.4, -47.5], [77.5, -48.1], [76.6, -48.7], [75.5, -49.1], [74.5, -49.4], [72.4, -49.7], [71.4, -49.9, "s"],
    [57.9, -49.9], [56.8, -49.6], [55.8, -49.4], [54.7, -49.0], [53.7, -48.5], [52.7, -48.1], [51.6, -47.8], [50.6, -47.5], [49.5, -47.3],
    [48.5, -47.3], [47.5, -47.5, "c"], [46.5, -40.0, "c"]],
  gI: [[55.6, -24.3, "c"], [73.2, -24.3], [74.2, -24.6], [75.2, -24.9], [76.3, -25.3], [77.2, -25.9], [78.1, -26.5], [78.8, -27.3], [79.5, -28.0],
    [80.2, -28.9], [80.7, -29.8], [81.2, -30.8], [81.5, -31.9], [81.6, -32.9], [81.75, -34.0], [81.6, -35.0], [81.5, -36.0], [81.2, -37.1],
    [80.9, -38.1], [80.6, -39.1], [80.2, -40.2], [79.8, -41.2], [79.5, -42.3], [79.1, -43.3], [78.5, -44.2], [77.9, -45.1], [77.2, -45.8],
    [76.3, -46.4], [75.4, -46.9], [74.3, -47.2], [73.3, -47.5], [72.3, -47.6], [71.2, -47.8, "s"], [58.8, -47.8], [57.7, -47.6], [56.7, -47.3],
    [55.6, -47.0], [54.6, -46.7], [53.5, -46.4], [52.4, -45.6], [51.3, -44.6], [50.4, -43.5], [49.15, -42.0], [48.25, -40.0], [48.2, -38.0],
    [48.2, -36.0], [48.65, -34.0], [49.3, -32.0], [50.25, -30.0], [51.7, -28.0], [53.6, -26.5], [54.9, -24.8]],
  // the beavertail's plan, half widths from its tip (the top photograph, read at its height): behind BT.x and over BT.y
  // the sides are this outline, the tang in front of it as wide as the beavertail until it meets the slide's foot
  bt: { x: -3.0, y: -21.5, y1: -25.5, pl: [[-24.4, 0.0], [-24.3, 2.4], [-24.0, 4.0], [-23.4, 5.6], [-22.6, 6.6], [-21.6, 7.5], [-20.5, 8.1],
    [-19.0, 8.6], [-17.0, 9.0], [-15.0, 9.35], [-12.0, 9.55], [-7.0, 9.6]], w0: -3.5 },
  // the hammer's channel in the beavertail's top (the top photograph: dark from the lip at -24 to the slide, 7.0 across):
  // x from, to, floor, half width
  ch: [-24.0, 0.5, -16.9, 3.5],
  // the magazine well (grip coordinates, S&W's 18 degree grip): a point on its front line and the angle, its depth from
  // that line back, half width, rounding
  ml: [25.0, -89.0], ang: 18.0, well: [0.0, 32.0, 6.2, 1.5],
  // rooms under the slide: the recoil spring (x from, floor, half width), the barrel's lug (x from, to, floor, half
  // width), the slide's chin in the dust cover's front (x from, floor, half width, the floor's corners' radius: 0.15
  // clear of the chin all round)
  rsp: [74.0, -17.8, 5.6], lug: [50.0, 76.0, -16.0, 5.2], chin: [111.0, -22.25, 8.9, 6.15],
  // the back strap's stipple: the oval wing on each side (both photographs' grainy area, the left and the right ones
  // averaged; they agree within 0.3), open behind (the stipple runs round the back)
  ov: [[-35.0, -26.0], [-6.0, -26.8], [-5.0, -27.0], [-3.6, -27.5], [-2.0, -27.6], [-0.9, -28.7], [0.6, -28.7], [1.8, -27.8], [3.4, -27.85],
    [4.7, -28.65], [5.9, -29.7], [6.8, -31.1], [7.2, -32.6], [7.4, -34.5], [7.4, -36.5], [7.3, -38.5], [7.3, -39.8], [8.1, -40.9], [9.2, -42.0],
    [10.4, -43.2], [11.4, -44.4], [12.4, -45.6], [13.2, -46.9], [14.0, -48.4], [14.8, -49.9], [15.4, -51.3], [15.9, -52.8], [16.3, -54.4],
    [16.6, -56.0], [16.8, -57.6], [16.95, -59.4], [16.95, -61.0], [16.75, -62.8], [16.55, -64.4], [16.15, -66.0], [15.6, -67.5], [14.95, -69.0],
    [14.25, -70.4], [13.4, -71.9], [12.5, -73.2], [11.5, -74.5], [10.4, -75.7], [9.3, -76.7], [8.0, -77.7], [6.7, -78.6], [5.4, -79.4],
    [4.1, -80.2], [2.7, -81.0], [1.2, -81.7], [-0.3, -82.2], [-1.8, -82.6], [-3.3, -83.0], [-4.9, -83.3], [-6.6, -83.4], [-8.1, -83.4],
    [-9.4, -83.6], [-12.0, -83.0], [-15.0, -82.2], [-18.0, -81.3], [-20.5, -80.4], [-22.5, -79.8], [-35.0, -79.8]],
  // the front strap's panel: its rear edge as both photographs show it (it reaches round the front strap), open in front
  fp: [[37.65, -55.0], [36.35, -55.85], [35.6, -57.3], [34.75, -58.6], [34.05, -60.05], [33.75, -61.6], [33.3, -63.05], [32.7, -64.55],
    [32.25, -66.0], [31.7, -67.5], [31.3, -69.0], [30.75, -70.5], [30.35, -72.0], [29.95, -73.45], [29.4, -74.95], [28.95, -76.45],
    [28.55, -77.95], [28.1, -79.4], [27.6, -80.85], [27.15, -82.35], [26.8, -83.95], [26.9, -85.55], [27.4, -87.0], [28.2, -87.9], [42.0, -88.5],
    [50.0, -55.0]],
  // the E-Series' grip (S&W's photographs of items 13897 and 13957, both sides of each, their grips read against the
  // frame's silhouette there: the right ones 0.75 forward, the left 0.1 to 0.3): the back strap's wings 1.2 smaller
  // round their front, 0.7 along their bottom, than the CSX's (the stipple's edge read the same way on all six
  // photographs: at x -6 to 6 the E-Series' 0.6 to 0.9 higher), easing to none over their top (ewE: by, from, to, less
  // along the bottom); the front panel far larger than the CSX's (its rear edge 17.4 to 19.4
  // behind the guard, its bottom 3.6 over the foot, reaching round the front strap), coarse like the wings; a smooth
  // strip 1.2 wide down it 5.15 behind the front strap's edge (all four: no grain there; y, x)
  ewE: [1.2, -38.0, -46.0, 0.5],
  fpE: [[50, -57], [39, -53.2], [36.5, -52], [34.7, -51.2], [33.7, -50.65], [32.5, -50.3], [31.5, -49.9], [30.6, -49.2], [29.5, -48.1],
    [28.5, -47], [27.4, -46.05], [26.3, -45.45], [25, -45.1], [23, -44.9], [21.5, -44.95], [20.5, -45.1], [19.5, -45.4], [18.5, -45.95],
    [17.65, -47], [17.35, -48], [17.45, -49], [17.71, -50], [18.18, -52], [18.68, -54], [19.15, -56], [19.37, -58], [19.43, -60],
    [19.34, -62], [19.09, -64], [18.65, -66], [18.06, -68], [17.56, -70], [16.49, -72], [15.34, -74], [13.81, -76], [12.21, -78],
    [10.59, -80], [9.97, -81], [9.74, -82], [9.9, -83], [10.18, -84], [10.87, -85], [12, -85.55], [13.5, -85.7], [16, -85.6],
    [20, -85.45], [24, -85.3], [28, -85.15], [32, -85], [50, -84.3]],
  fsE: { w: 0.6, pts: [[-86, 24.9], [-84, 25.45], [-80, 26.8], [-74, 28.75], [-68, 30.65], [-62, 32.5], [-58, 33.35], [-56, 33.65], [-54, 34.1], [-53, 34.55]] },
  // the joint across the beavertail where the back strap's top meets the frame (both side photographs and the top one)
  bj: [[-15.4, -13.9], [-15.15, -17.4], [-14.9, -20.9]],
  // the joint along the back strap heel's sloping front edge (both photographs)
  bh: [[-10.2, -82.6], [-11.6, -85.9], [-13.0, -89.2]],
  // the shelf each side under the thumb safety's pad (both photographs: a dark band 1.5 wide along its front edge,
  // leaning back 0.27 per mm down, and one along its foot from -21.25 to -22.75, a fine line at its rear at 0.9, its
  // face lit up to -11.75 in front of the pad; the three-quarter ones: the face standing out of the frame's side, its
  // front turned forward): its foot's outline (the bands' outer edges), its face and the frame's side out from the
  // centre line, the chamfers' widths (front and foot, rear, top); the pad lies on it
  shf: { pts: [[0.9, -22.75, "cs"], [10.0, -22.75], [11.3, -22.0], [12.35, -21.0], [13.0, -20.5], [13.65, -20.0], [14.25, -19.0], [14.5, -18.0],
    [15.25, -17.0], [15.65, -16.0], [15.85, -15.0], [16.25, -14.0], [16.6, -13.0], [16.6, -11.4, "cs"], [0.9, -11.4, "cs"]],
    z: 12.2, z0: 11.3, cw: 1.5, cr: 0.6, ct: 0.4 }
};
// whether a build gets S&W's frame: the CSX on its factory frame (the catalog's slimline subcompact one), the E-Series
// on theirs (the catalog's subcompact one: "csxe/"), with no magwell or base plate of another make
function gsxCsxFrTag(t) {
  var id = t && t.firearmId, v = id && GSX_CSX.ids[id];
  if (!v) return "";
  try { var f = pT(t); if (!f || !(v === "csx" ? /^gx-fr-slim-sub$/ : /^pf-fr-sub$/).test(f.id)) return ""; } catch (e) { return ""; }
  var pk = t.picks || {};
  return pk.baseplate || pk.magwell ? "" : v === "csx" ? "csx/" : "csxe/";
}
// the frame's foot at x (both photographs: the dark joint over the magazine falls 0.0885 mm per mm toward the front),
// the back strap's heel behind it
function gsxCsxFootL(x) { return -86.7 - 0.0885 * (x + 11.9); }
function gsxCsxFootY(x) { return x < -13.1 ? -90.1 : x < -11.9 ? -90.1 + 3.4 * (x + 13.1) / 1.2 : gsxCsxFootL(x); }
// grip coordinates: how far behind the well's front line
function gsxCsxE(x, y) { var Q = GSX_CSXFR, a = Q.ang * Math.PI / 180; return -(x - Q.ml[0]) * Math.cos(a) + (y - Q.ml[1]) * Math.sin(a); }
function gsxCsxOpen() { return H("pistol/csx/fr/open", function () { return GSXS.shape(gsxCurve(GSX_CSXFR.gI, true, 0.3), 0.2); }); }
// the frame's body: the side outline extruded to its widths with its edges rounded; the tang and the beavertail (behind
// BT.x, over BT.y) are the beavertail's plan, eased into the grip's widths under it
function gsxCsxFrBody() {
  var Q = GSX_CSXFR, S = GSXS, SH = S.shape(gsxCurve(Q.out, true, 0.4), 0.25), BT = Q.bt, GI = gsxCsxOpen();
  var wfn = function (x, y) {
    var hg = Q.hwG + (Q.hwF - Q.hwG) * gsxSs(-70, -88, y), w = Q.hwU + (hg - Q.hwU) * gsxSs(-23.5, -32, y) * (1 - gsxSs(40, 47, x));
    // the walls round the trigger: curving in to the guard's width over 7 mm from the window, under the dust cover
    var k = gsxSs(-23.8, -25.5, y), t = gsxSs(0.3, 7.0, GI.d(x, y));
    return w + (Q.hwT + (w - Q.hwT) * t - w) * k;
  };
  var wf = S.bake2(SH, wfn);
  // the sides' slope: where the walls curve in under the dust cover the width falls up to 6 mm in 2, so the sides' field
  // is divided by it to stay a distance (as it was, five times too large there, the mesher skipped cells the surface
  // crossed and left holes in the walls behind the trigger)
  var sf = S.bake2(SH, function (x, y) {
    var e = 0.05, gx = wfn(x + e, y) - wfn(x - e, y), gy = wfn(x, y + e) - wfn(x, y - e);
    return Math.sqrt(1 + (gx * gx + gy * gy) / (4 * e * e));
  });
  var rf = S.bake2(SH, function (x, y) {
    var r = 0.9 + (2.2 - 0.9) * gsxSs(-14, -21, y);
    // the dust cover's front corners round in plan (the top photographs: a dark gradient from 121.25 to 124)
    r += (2.5 - r) * gsxSs(119.5, 121.5, x);
    var g = gsxSs(-26, -34, y) * (1 - gsxSs(40, 47, x));
    if (g > 0) {
      var rg = 5.0, dB = y - gsxCsxFootY(x);
      if (dB < 5) rg = Math.min(rg, 1.0 + (rg - 1.0) * gsxSm((dB - 0.3) / 4.7));
      r += (rg - r) * g;
    }
    var dO = GI.d(x, y); if (dO < 3) r = Math.min(r, 0.6 + (r - 0.6) * gsxSm(dO / 3));
    return r;
  });
  var pl = BT.pl, P2 = pl.map(function (p) { return [p[0], p[1]]; });
  P2.push([BT.w0, Q.hwU, "s"], [40, Q.hwU, "c"], [40, -Q.hwU, "cs"], [BT.w0, -Q.hwU]);
  for (var k = pl.length - 1; k >= 1; k--) P2.push([pl[k][0], -pl[k][1]]);
  var PL = S.shape(gsxCurve(P2, true, 0.25), 0.15), wm = Q.hwG + 0.3;
  return { f: function (x, y, z) {
    var d2 = SH.d(x, y), rr = rf(x, y), ww = wf(x, y), g = (Math.abs(z) - ww) / sf(x, y);
    if (x < BT.x + 2 && y > BT.y1) {
      var e = gsxSs(BT.y, BT.y1, y) + gsxSs(BT.x, BT.x + 2, x); if (e > 1) e = 1;
      g = PL.d(x, z) * (1 - e) + g * e;
    }
    if (rr > ww) rr = ww;
    var qx = d2 + rr, qy = g + rr, ox = Math.max(qx, 0), oy = Math.max(qy, 0);
    return Math.min(Math.max(qx, qy), 0) + Math.sqrt(ox * ox + oy * oy) - rr;
  }, b: [SH.b[0], SH.b[1], -wm, SH.b[2], SH.b[3], wm] };
}
// the shelf under each safety pad: its face out at z, chamfered down to the frame's side round its foot's outline (the
// front and the foot wide, the rear and the top steep)
function gsxCsxShelf() {
  var Q = GSX_CSXFR.shf, sh = GSXS.shape(gsxCurve(Q.pts, true, 0.3), 0.15), dz = Q.z - Q.z0;
  return { f: function (x, y, z) {
    var az = Math.abs(z), d = sh.d(x, y), w = Q.cw;
    w += (Q.cr - w) * (1 - gsxSs(1.4, 2.6, x));
    w += (Q.ct - w) * gsxSs(-12.8, -12.0, y) * (1 - gsxSs(13.5, 15.0, x));
    var k = dz / w;
    return Math.max((az - Q.z0 + k * d) / Math.sqrt(1 + k * k), az - Q.z, 10.5 - az);
  }, b: [sh.b[0] - 0.5, sh.b[1] - 0.5, -Q.z - 0.5, sh.b[2] + 0.5, sh.b[3] + 0.5, Q.z + 0.5] };
}
// the frame's field and its texture callback
function gsxCsxFrSdf() {
  var Q = GSX_CSXFR, S = GSXS, c = Q.top, GI = gsxCsxOpen();
  var guard = S.extrude(S.shape([gsxCurve(Q.gO, true, 0.4), gsxCurve(Q.gI, true, 0.3)], 0.2), Q.hwT, 1.4);
  var body = gsxCsxFrBody(), base = S.union(S.blend(1.2, body, guard), gsxCsxShelf()), cuts = [], W = Q.well;
  // the magazine well, open at the foot and into the slide
  cuts.push({ f: function (x, y, z) {
    var e = gsxCsxE(x, y), de2 = Math.max(W[0] - e, e - W[1]) + W[3], dz = Math.abs(z) - W[2] + W[3], oe = Math.max(de2, 0), oz = Math.max(dz, 0);
    return Math.sqrt(oe * oe + oz * oz) + Math.min(Math.max(de2, dz), 0) - W[3];
  }, b: [-12, -95, -W[2] - 1, 52, c + 3, W[2] + 1] });
  var RS = Q.rsp, LG = Q.lug, CH = Q.ch;
  cuts.push(S.box(RS[0], Q.F + 4, RS[1], c + 4, -RS[2], RS[2], 0.6), S.box(LG[0], LG[1], LG[2], c + 4, -LG[3], LG[3], 0.5));
  // the channel for the slide's chin: a U, open at the top and the front
  var CC = Q.chin;
  cuts.push({ f: function (x, y, z) {
    var qz = Math.abs(z) - (CC[2] - CC[3]), qy = CC[1] + CC[3] - y;
    return Math.max(Math.min(Math.max(qz, qy), 0) + Math.hypot(Math.max(qz, 0), Math.max(qy, 0)) - CC[3], CC[0] - x);
  }, b: [CC[0] - 0.5, CC[1] - 0.5, -CC[2] - 0.5, Q.F + 4, c + 4, CC[2] + 0.5] });
  // the hammer's channel in the beavertail's top
  cuts.push(S.box(CH[0], CH[1], CH[2], c + 6, -CH[3], CH[3], 0.4));
  // the guard's opening and the trigger's window, through
  cuts.push({ f: function (x, y, z) { return GI.d(x, y); }, b: [GI.b[0] - 0.5, GI.b[1] - 0.5, -16, GI.b[2] + 0.5, GI.b[3] + 0.5, 16] });
  cuts = cuts.concat(gsxCsxFrPartCuts(base));
  var frame = S.sub.apply(null, [base, 0.3].concat(cuts));
  // ---- S&W's textures
  var OV = S.shape(gsxCurve(Q.ov, true, 0.3), 0.15), FP = S.shape(gsxCurve(Q.fp, true, 0.3), 0.15);
  var tex = function (x, y, z, nx, ny, nz) {
    if (y > c - 0.6 && ny > 0.6) return null;
    // the back strap's wings and back: coarse stipple inside a smooth rim 0.5 wide
    var dv = OV.d(x, y);
    if (dv < 0) return dv < -0.5 ? [1, 3, 0.4, 0.85] : [1, 2, 0.4, 0.05];
    // the front strap's panel ("fine and abrasive")
    if (FP.d(x, y) < 0) return [1, 2.5, 0.4, 0.7];
    // the aluminium: plain
    return [1, 2, 0.4, 0.04];
  };
  // the E-Series': its smaller wings; its front panel coarse like them, with the smooth strip down it
  var OVE = S.shape(gsxCurve(gsxCsxOvE(), true, 0.3), 0.15), FPE = S.shape(gsxCurve(Q.fpE, true, 0.3), 0.15), FS = Q.fsE;
  var texE = function (x, y, z, nx, ny, nz) {
    if (y > c - 0.6 && ny > 0.6) return null;
    var dv = OVE.d(x, y);
    if (dv < 0) return dv < -0.5 ? [1, 3, 0.4, 0.85] : [1, 2, 0.4, 0.05];
    if (FPE.d(x, y) < 0) return Math.abs(x - gsxCsxLerp(FS.pts, y)) < FS.w ? [1, 2, 0.4, 0.04] : [1, 3, 0.4, 0.85];
    return [1, 2, 0.4, 0.04];
  };
  return { f: frame, tex: tex, texE: texE, base: base, body: body };
}
// the E-Series' wings: the CSX's outline moved in by ewE[0] (its points run over the top, down the front and back under
// it, so inward is to the right of their run), easing to none over the top
function gsxCsxOvE() {
  return H("pistol/csx/fr/ove", function () {
    var Q = GSX_CSXFR, L = Q.ov, E = Q.ewE, n = L.length;
    return L.map(function (p, i) {
      var a = L[Math.max(i - 1, 0)], b = L[Math.min(i + 1, n - 1)], tx = b[0] - a[0], ty = b[1] - a[1], tl = Math.hypot(tx, ty) || 1, k = (E[0] - E[3] * (tx / tl) * (tx / tl)) * gsxSs(E[1], E[2], p[1]);
      return [p[0] + k * ty / tl, p[1] - k * tx / tl];
    });
  });
}
function gsxCsxFrSdfC() { return H("pistol/csx/fr/sdf", gsxCsxFrSdf); }
// the dark joints round the back strap's wings, along the front panel's rear edge and across the beavertail, and the
// dark floor of the hammer's channel
function gsxCsxFrTrim(R, ce) {
  var Q = GSX_CSXFR, S = GSXS, b = new U(), out = [];
  var prof = [[-0.17, -0.09], [-0.12, 0.03], [0.12, 0.03], [0.17, -0.09]];
  var oL = ce ? gsxCsxOvE() : Q.ov, ov = oL.slice(1, oL.length - 1), fp = ce ? Q.fpE.slice(2, Q.fpE.length - 2) : Q.fp.slice(0, 24);
  [ov, fp, Q.bj, Q.bh].forEach(function (L) { [1, -1].forEach(function (s) { b.add("gsxCavity", gsxBgSweepS(L, prof, R.f.f, s)); }); });
  var CH = Q.ch;
  out = out.concat(gsxPart().sdf("gsxCavity", S.box(CH[0] + 0.3, CH[1] - 0.6, CH[2] - 0.3, CH[2] + 0.05, -CH[3] + 0.05, CH[3] - 0.05, 0.2), 0.15, { lip: 1.3 }).out());
  return b.build().concat(out);
}
function gsxCsxFrame(t) {
  var R = gsxCsxFrSdfC(), ce = /^csxe/.test((t && t.gk) || "");
  return gsxByMat(gsxPart().sdf("frame", R.f, 0.42, { lip: 1.3, tex: ce ? R.texE : R.tex }).out().concat(gsxBgTry("csx trim", function () { return gsxCsxFrTrim(R, ce); }) || []));
}
// ---- the parts in S&W's frame, as S&W pictures them: the hammer down, the thumb safety on SAFE, the slide stop down,
// the release's button on the left; each traced on both side photographs with a millimetre grid laid on them, how far
// each stands out from the top one
var GSX_CSXPT = {
  // the slide stop: each lever's outline (the hub round the cross pin, the arm, the ridged pad; both photographs read
  // at 20 px/mm down each lever every 0.25 mm: the lit faces' ends, the recess's floor lit above and below them; the
  // right pad and its ridges tilted up 0.075 per mm toward the front, tl), the pad's ridges (y at x 40),
  // its face out from the centre line along x (the top photograph: 14.05 over the pad, 13.35 along the arm, 13.6 at the
  // hub), the floor of its recess in the frame, the recesses' outlines; the cross pin's head on the right (r, ring)
  sp: { fl: 10.7,
    L: { pts: [[62.3, -12.3], [63.6, -12.45], [64.45, -13.1], [64.95, -14.4], [64.6, -15.9], [63.7, -17.1], [62.3, -17.55], [61.0, -17.45],
      [60.0, -17.0], [59.3, -16.1], [58.2, -15.55], [56.0, -15.1], [54.0, -15.2], [52.0, -15.3], [50.0, -15.65], [48.0, -16.15], [45.0, -16.45],
      [42.0, -16.65, "s"], [37.8, -16.75], [37.0, -16.2, "c"], [37.0, -12.1, "c"], [37.6, -11.5, "s"], [49.6, -11.7, "c"], [50.4, -12.75],
      [52.0, -13.05], [54.0, -13.1], [56.0, -12.85], [58.0, -12.7], [60.0, -12.5], [61.2, -12.35]], gr: [-12.75, -13.5, -14.25, -15.0] },
    R: { pts: [[62.5, -12.3], [63.6, -12.45], [64.5, -12.9], [65.05, -13.6], [65.25, -14.4], [65.05, -15.4], [64.5, -16.5], [63.6, -17.35],
      [62.5, -17.8], [61.3, -17.7], [60.2, -17.3], [59.4, -16.6], [58.2, -16.05], [56.0, -15.85], [54.0, -16.05], [52.0, -16.25], [50.6, -16.45],
      [49.6, -17.05], [48.0, -17.35, "s"], [37.8, -18.1], [37.0, -17.75, "c"], [36.8, -16.9], [36.8, -14.9, "c"], [37.4, -14.2, "s"], [50.4, -13.2],
      [52.5, -13.3], [54.0, -13.35], [56.0, -13.15], [58.0, -12.9], [60.0, -12.6], [61.3, -12.4]], gr: [-14.75, -15.5, -16.25, -17.0], tl: 0.075,
      pin: [62.0, -14.4, 1.25, 1.6] },
    gx: [37.5, 50.0],
    out: [[36.0, 14.05], [47.0, 14.0], [52.0, 13.4], [57.0, 13.35], [60.0, 13.6], [66.0, 13.5]],
    recL: [[36.25, -11.5, 1.0], [67.0, -11.5, 2.0], [67.0, -20.25, 4.0], [36.25, -20.25, 1.0]],
    recR: [[36.0, -11.7, 1.0], [67.5, -11.7, 2.0], [67.5, -20.7, 4.0], [36.0, -20.7, 1.0]] },
  // the thumb safety on SAFE: each lever's outline (the ridged pad in front, the pivot behind under the beavertail's
  // front), the pad's ridges parallel to its top edge (pitch, count), its face out from the centre line along x (the
  // top photograph: 9.5 at the pivot, 10.95, 12.15, 13.25, 13.9 over the pad), its thickness; the pivot's head on the
  // left
  saf: { th: 1.6, pit: 0.72, n: 6,
    L: { pts: [[11.25, -7.0, "c"], [11.0, -9.0], [10.75, -11.5], [10.0, -12.5], [7.5, -15.0], [-11.0, -19.3], [-13.5, -20.0, "c"], [-14.6, -18.0],
      [-14.6, -14.5], [-13.5, -12.5, "c"], [-10.0, -11.0], [-5.0, -10.5], [2.0, -9.3, "c"]], top: [[11.25, -7.0], [2.0, -9.3]], piv: [-12.7, -17.0, 1.3] },
    R: { pts: [[12.2, -8.7, "c"], [12.0, -11.0], [11.4, -13.2], [10.2, -14.4], [8.0, -15.5], [3.0, -17.5], [-11.0, -19.7], [-13.0, -20.0, "c"],
      [-14.5, -18.7], [-14.5, -14.5], [-13.0, -13.5, "c"], [-10.0, -12.7], [-0.5, -12.6, "c"], [0.2, -11.75, "c"]], top: [[12.2, -8.7], [0.2, -11.75]] },
    out: [[-14.6, 9.45], [-13.0, 9.5], [-10.0, 10.95], [-5.0, 12.15], [0.0, 13.25], [4.0, 13.9], [9.0, 13.95], [11.5, 13.6], [12.4, 13.0]] },
  // the release: S&W's stippled button on the left (a teardrop: its round end behind, its tail forward and up), its
  // recess 0.55 round it and 1.5 deep, the button 0.5 proud of the frame; on the right the catch's plate in its
  // teardrop recess (round end in front) and the slotted cap in a dark ring (slots' heights)
  rel: { L: { c: [35.8, -41.6, 4.0], t: [43.0, -37.9, 2.2], gap: 0.55, dep: 1.5, up: 0.5 },
    R: { c: [40.6, -41.3, 3.9], t: [33.4, -37.6, 1.7], gap: 0.3, dep: 0.8, cap: [40.6, -41.2, 2.3, 2.9], sl: [-40.55, -41.85] } },
  // the trigger: the fan-shaped body in the frame's window and its flat face (the opening's rear edge on both
  // photographs; its bottom behind the blade's foot, -45.55, read in columns on both), half width, the two pins through
  // it, the integrated safety's blade in the face (y from, to, half width, how far in front of the face)
  trg: { hw: 3.4, pts: [[55.6, -21.0, "c"], [55.2, -24.3], [53.9, -26.5], [52.0, -28.0], [50.55, -30.0], [49.6, -32.0], [48.95, -34.0], [48.5, -36.0],
    [48.5, -38.0], [48.55, -40.0], [49.45, -42.0], [50.7, -43.5], [51.4, -44.6], [52.2, -45.35], [53.0, -45.55, "c"], [56.3, -45.55, "c"], [56.75, -45.2],
    [57.05, -44.6, "c"], [58.8, -44.5], [59.6, -43.9, "c"], [59.5, -42.9], [59.2, -41.8],
    [59.0, -40.8], [58.8, -39.8], [58.6, -38.7], [58.5, -37.7], [58.3, -36.6], [58.2, -35.6], [58.0, -34.5], [58.0, -33.5], [57.9, -32.5],
    [58.0, -31.4], [58.2, -30.4], [58.6, -29.4], [59.0, -28.3], [59.6, -27.4], [60.2, -26.5], [60.8, -25.6], [61.6, -24.9], [61.9, -24.2],
    [62.0, -21.0, "c"]], pins: [[53.5, -33.4, 0.75, 1.0], [52.8, -41.3, 0.75, 1.0]], blade: [-28.6, -43.0, 0.9, 0.45] },
  // the E-Series' trigger (S&W's photographs, both sides alike): two pockets sunk in each side, traced along their dark
  // walls at 20 px/mm on all four photographs and placed by the pins (the right ones' read within 0.1 of the CSX's);
  // the numeral in the lower one and the ejector-pin rings are not drawn; their depth (dep, pk, below)
  trge: {
  // its body is not the CSX's (all four side photographs: the light side face's edges in rows and columns, the
  // silhouette against the guard's opening): the rear edge the same, the bottom flat at -45.55 out to a toe at 60.4
  // under the blade, the face about 1 mm further forward (the light face's edge plus the 0.6 round); the safety blade a
  // wedge standing out of the face from -30.8 down to its foot at -43.62, 3.5 proud there (the silhouette's front
  // edge; both front three-quarter photographs show it as a paddle out of a slot in the face); the blade's half width
  // taken as the CSX's (not measured: it reads dark, in shadow inside the body's sides, on every side photograph)
  pts: [[55.6, -21.0, "c"], [55.2, -24.3], [53.9, -26.5], [52.0, -28.0], [50.55, -30.0], [49.6, -32.0], [48.95, -34.0], [48.5, -36.0],
    [48.5, -38.0], [48.55, -40.0], [49.45, -42.0], [50.7, -43.5], [51.4, -44.6], [52.2, -45.35], [53.0, -45.55, "c"], [59.3, -45.55, "c"],
    [59.95, -45.3], [60.35, -44.7], [60.45, -43.6], [60.2, -42.4], [59.86, -41.0], [59.74, -40.0], [59.47, -38.0], [59.28, -36.0],
    [59.16, -34.0], [59.13, -32.0], [59.3, -31.0], [59.79, -30.0], [60.47, -28.0], [61.25, -26.0], [61.7, -25.2], [62.0, -24.2], [62.0, -21.0, "c"]],
  bw: 0.9, bl: [[58.6, -30.8, 0.2], [59.75, -30.8, 0.3], [59.81, -32.0, 0], [60.27, -34.0, 0], [60.93, -36.0, 0], [61.67, -38.0, 0], [62.54, -40.0, 0],
    [63.46, -42.0, 0], [63.72, -43.62, 0.6], [59.6, -43.62, 0], [59.2, -41.5, 0], [58.85, -39.0, 0], [58.6, -36.0, 0], [58.5, -33.0, 0]],
  dep: 0.4, pk: [
    [[56.67, -25.83], [57.17, -25.83], [57.52, -25.98], [57.95, -26.43], [58.09, -26.88], [57.72, -28.28], [57.42, -29.78], [57.31, -31.18],
      [57.29, -31.73], [57.12, -32.16], [56.47, -32.71], [56.02, -32.76], [55.62, -32.61], [54.8, -31.73], [54.25, -31.45], [53.37, -31.36],
      [52.52, -31.43], [51.97, -30.98], [51.9, -30.63], [52.59, -29.5], [53.57, -28.33], [54.57, -27.33], [55.67, -26.43]],
    [[51.02, -33.93], [51.42, -34.03], [52.27, -34.98], [53.07, -35.33], [54.02, -35.33], [54.47, -35.18], [55.42, -34.36], [55.62, -34.28],
      [56.74, -34.33], [57.07, -34.5], [57.37, -34.88], [57.59, -37.48], [57.95, -40.28], [58.52, -43.28], [58.45, -43.73], [58.02, -44.13],
      [54.77, -44.16], [54.42, -44.03], [54.04, -43.68], [53.93, -43.33], [54.07, -42.98], [54.55, -42.4], [54.74, -41.73], [54.72, -40.81],
      [54.32, -40], [53.9, -39.66], [53.17, -39.38], [52.47, -39.38], [51.77, -39.63], [51.27, -39.93], [50.85, -39.93], [50.4, -39.53],
      [50.24, -39.08], [50.15, -38], [50.19, -35.38], [50.37, -34.5], [50.8, -34.05]]] },
  // the hammer down against the slide's rear face: the ring's outer edge (both cut-out edges), its opening, the body
  // below it (seen only in the ring's leg behind the face: the body runs inside the slide's foot and down into the
  // beavertail's channel between the ears); half width; the ring's serrations round its back (centre, radius,
  // from, to (degrees), pitch)
  ham: { hw: 3.1, pts: [[-1.9, 4.85], [-2.5, 5.0], [-3.5, 5.4], [-4.5, 5.55], [-5.4, 5.4], [-5.95, 5.0], [-6.5, 4.55], [-6.95, 4.15], [-7.2, 3.6],
    [-7.45, 3.0], [-7.5, 2.4], [-7.45, 1.8], [-7.2, 1.2], [-6.95, 0.6], [-6.6, 0.0], [-6.2, -0.5], [-5.5, -1.0], [-4.85, -1.65], [-4.4, -2.0],
    [-3.95, -2.45], [-3.6, -2.85, "c"], [-3.3, -4.0], [-4.5, -9.0], [-5.0, -10.6], [-6.6, -12.0], [-6.8, -14.0], [-6.0, -15.6], [-4.0, -15.8],
    [-2.8, -14.5], [-2.6, -12.0], [-2.4, -6.0], [-1.6, -2.0], [-1.45, 1.0], [-1.5, 3.8]],
    hole: [[-4.7, 3.2], [-3.8, 3.35], [-2.9, 3.1], [-2.45, 2.75], [-2.6, 1.6], [-2.85, 0.4], [-3.0, -0.35], [-3.3, -0.2], [-3.9, 0.3], [-4.5, 0.9],
      [-5.0, 1.4], [-5.3, 2.0], [-5.25, 2.6], [-4.9, 3.0]], ser: [-4.4, 2.4, 3.1, 62, 214, 0.85] },
  // the pins' ends seen on each side (the left one at the safety lever's foot, the right one under it): x, y, radius,
  // side
  pins: [[-1.5, -17.0, 1.0, -1], [-3.0, -19.0, 1.0, 1]],
  // the magazine set in S&W's well: the platform's front line (a point, its angle), how far it is moved up, the
  // clearance to the well's front, the depth scale, the width squeezed past zk by zs, the y under which it is folded
  // into the grip (box: x from, to, half width)
  mag: { f: [72.2, -16.0], ga: 21.6, dy: -1.4, cl: 0.3, k: 0.97, zk: 5.4, zs: 0.2, cut: -85.8, foot: [-8.0, 24.0, 5.6] },
  // the E-Series' (the catalog's subcompact 12-round magazine: its front line from 45.2 at -91 to 72.2 at -17, 20.0
  // degrees; its top rounds to the CSX's height; its body 11.4 out, squeezed into the well)
  mage: { f: [72.2, -17.0], ga: 20.0, dy: -0.8, cl: 0.3, k: 0.97, zk: 5.4, zs: 0.1, cut: -85.8, foot: [-8.0, 24.0, 5.6],
    // down to the base plate: the stretch from ys, the 12-round stand-in's walls ending at yw (its floor plate below,
    // read from the folded mesh), the folded floor's box inside the walls' foot (rear over the plate, front, half width)
    ys: -80.0, yw: -87.2, footE: [-11.2, 20.0, 5.6] },
  // on the E-Series the platform's parts inside the frame are its larger subcompact's: each fitted box to box into the
  // slimline platform's places on the CSX (x, y, z from; to)
  fit: { "locking-block": [76.0, -20.7, -5.8, 104.0, -10.2, 5.8], "trigger-bar": [24.0, -23.3, -1.4, 86.0, -12.3, 9.9], "trigger-housing": [3.0, -21.3, -7.2, 32.5, -4.1, 7.2] },
  // the base plate (both photographs, under the 12-round magazine's sleeve; the 10-round one sits under the frame's
  // foot, tilted with it, its rear end against the heel's front): its rear and front ends, thickness, its ends' rounds,
  // half width
  pad: { x: [-12.2, 26.0], th: 3.7, r: [1.4, 2.0], hw: 6.6 },
  // the E-Series' short grip adapter (S&W's photographs, both sides of each 3.1 and 3.6: silhouettes and the joints'
  // dark lines, read in columns and rows at 0.05 mm against the frame's): under the frame's foot and heel 0.15 clear and
  // flush with its sides; its back face (top corner, the face), its front continuing the front strap's slope; its band
  // down to 7.13 under the foot line, ending at the front corner fb; the block under the heel, its bottom a line falling
  // 0.19 a mm to the front (y at x), its rear and front corners' rounds; the notch at nx where the block meets the base
  // plate; half width, edge round
  ad: { band: 7.13, nx: -11.8, fb: 25.3, blk: [-96.53, -0.19, -17], rc: 2.8, fc: 1.5, hw: 12.35, r: 0.6,
    back: [[-21.37, -90.25], [-21.35, -92.5]],
    front: [[28.0, -90.38], [27.7, -91.0], [27.48, -92.0], [27.05, -93.0], [26.62, -94.0], [26.2, -95.0], [25.7, -96.0], [25.45, -96.6]] },
  // the 12-round magazine's base plate under it: its ends (rear, front at the top), its top under the foot line, its
  // front and bottom read on the four photographs (the bottom flattens and rises into the front), its rear-bottom
  // corner; half width (0.35 inside the adapter's: the lit lip at the band's foot on the three-quarter photographs)
  pade: { x: [-11.7, 25.25], top: 7.23, hw: 12.0, rb: [-11.7, -97.38],
    low: [[25.1, -97.5], [24.81, -98.0], [24.49, -98.5], [24.23, -99.0], [23.95, -99.35], [23.5, -99.6], [23.0, -99.72], [22.0, -99.8],
      [21.0, -99.83], [19.0, -99.8], [17.0, -99.73], [15.0, -99.62], [10.0, -99.25], [5.0, -98.83], [0.0, -98.39], [-5.0, -97.96], [-10.0, -97.53]] }
};
// a smooth profile through a table (cubic Hermite, each point's slope from its neighbours): the levers' faces turn
// evenly instead of in flat facets
function gsxCsxSmooth(T, x) {
  var n = T.length;
  if (x <= T[0][0]) return T[0][1];
  if (x >= T[n - 1][0]) return T[n - 1][1];
  var i = 1; while (x > T[i][0]) i++;
  var a = T[i - 1], b = T[i], h = b[0] - a[0], t = (x - a[0]) / h, t2 = t * t, t3 = t2 * t;
  var m = function (k) { var p = T[Math.max(k - 1, 0)], q = T[Math.min(k + 1, n - 1)]; return (q[1] - p[1]) / (q[0] - p[0]); };
  return (2 * t3 - 3 * t2 + 1) * a[1] + (t3 - 2 * t2 + t) * m(i - 1) * h + (3 * t2 - 2 * t3) * b[1] + (t3 - t2) * m(i) * h;
}
function gsxCsxLerp(T, x) {
  if (x <= T[0][0]) return T[0][1];
  for (var i = 1; i < T.length; i++) if (x <= T[i][0]) { var a = T[i - 1], b = T[i]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); }
  return T[T.length - 1][1];
}
// a lever on side s (+1 right, -1 left) from fl(x) out to o(x) from the centre line, its edges rounded r
function gsxCsxLever(sh, s, o, fl, r) {
  return { f: function (x, y, z) { var u = s * z; return gsxSdRmax(sh.d(x, y), Math.max(u - o(x), fl(x, y) - u), r); },
    b: [sh.b[0] - 0.5, sh.b[1] - 0.5, s > 0 ? 7 : -15.5, sh.b[2] + 0.5, sh.b[3] + 0.5, s > 0 ? 15.5 : -7] };
}
function gsxCsxSpShape(k) { return H("pistol/csx/pt/sp/" + k, function () { return GSXS.shape(gsxCurve(GSX_CSXPT.sp[k].pts, true, 0.15), 0.06); }); }
function gsxCsxSafShape(k) { return H("pistol/csx/pt/saf/" + k, function () { return GSXS.shape(gsxCurve(GSX_CSXPT.saf[k].pts, true, 0.15), 0.06); }); }
// each safety lever's inner face; behind -5.4 and over -11.4 the lever is no deeper than 11.65 (it rides over the
// frame's top there), the step eased over 2 mm so the field stays whole (a hard step left cracks in the lever's inside)
function gsxCsxSafIn(x, y) {
  var K = GSX_CSXPT.saf, i = gsxCsxSmooth(K.out, x) - K.th;
  return i + Math.max(11.65 - i, 0) * gsxSs(-12.4, -10.4, y) * gsxSs(-6.4, -4.4, x);
}
// the frame's cuts for the parts: the slide stop's recesses, the safety's (to each lever's inner face), the release's
function gsxCsxFrPartCuts(base) {
  var K = GSX_CSXPT, S = GSXS, cuts = [], SP = K.sp;
  [["recL", -1], ["recR", 1]].forEach(function (q) {
    var sh = gsxShape(SP[q[0]], 0, 0.12), s = q[1];
    cuts.push({ f: function (x, y, z) { return Math.max(sh.d(x, y), SP.fl - s * z); }, b: [sh.b[0] - 0.5, sh.b[1] - 0.5, s > 0 ? SP.fl - 0.5 : -16, sh.b[2] + 0.5, sh.b[3] + 0.5, s > 0 ? 16 : -SP.fl + 0.5] });
  });
  [["L", -1], ["R", 1]].forEach(function (q) {
    var sh = gsxCsxSafShape(q[0]), s = q[1];
    cuts.push({ f: function (x, y, z) { return Math.max(sh.d(x, y) - 0.15, gsxCsxSafIn(x, y) - 0.05 - s * z); }, b: [sh.b[0] - 0.7, sh.b[1] - 0.7, s > 0 ? 6 : -16, sh.b[2] + 0.7, sh.b[3] + 0.7, s > 0 ? 16 : -6] });
  });
  var RL = K.rel.L, RR = K.rel.R, zL = gsxBgFaceZ(base.f, RL.c[0], RL.c[1], -1), zR = gsxBgFaceZ(base.f, RR.c[0], RR.c[1], 1);
  var tL = gsxBgTear(RL.c, RL.c[2] + RL.gap, RL.t, RL.t[2] + RL.gap), tR = gsxBgTear(RR.c, RR.c[2] + RR.gap, RR.t, RR.t[2] + RR.gap);
  cuts.push({ f: function (x, y, z) { return Math.max(tL(x, y), z - (zL + RL.dep)); }, b: [29.0, -48.0, -16, 47.0, -33.0, zL + RL.dep + 0.5] });
  cuts.push({ f: function (x, y, z) { return Math.max(tR(x, y), (zR - RR.dep) - z); }, b: [29.0, -47.0, zR - RR.dep - 0.5, 46.0, -33.5, 16] });
  return cuts;
}
// the slide stop: both levers, their pads' ridges, the cross pin's head on the right
function gsxCsxStop() {
  var K = GSX_CSXPT.sp, S = GSXS, out = [], o = function (x) { return gsxCsxSmooth(K.out, x); }, fl = function () { return K.fl + 0.05; };
  [["L", -1], ["R", 1]].forEach(function (q) {
    var L = K[q[0]], s = q[1], sh = gsxCsxSpShape(q[0]), lev = gsxCsxLever(sh, s, o, fl, 0.45), tl = L.tl || 0;
    var gr = L.gr.map(function (yc) { return { f: function (x, y, z) { return Math.hypot(y - yc - tl * (x - 40), s * z - o(x) - 0.03, Math.max(0, K.gx[0] - x, x - K.gx[1])) - 0.18; }, b: [K.gx[0] - 0.5, yc - 1.4, s > 0 ? 12.5 : -15, K.gx[1] + 0.5, yc + 1.4, s > 0 ? 15 : -12.5] }; });
    var f = S.sub.apply(null, [lev, 0.04].concat(gr));
    if (L.pin) { var PN = L.pin; f = S.sub(f, 0.05, { f: function (x, y, z) { var d = Math.hypot(x - PN[0], y - PN[1]); return Math.max(Math.max(d - PN[3], PN[2] + 0.05 - d), o(PN[0]) - 0.3 - s * z); }, b: [PN[0] - 2, PN[1] - 2, 11, PN[0] + 2, PN[1] + 2, 15] }); }
    out = out.concat(gsxPart().sdf("black", f, 0.06, { lip: 1.3 }).out());
    if (L.pin) {
      var P = L.pin, zf = o(P[0]);
      out = out.concat(gsxPart().sdf("steel", S.cyl("z", s > 0 ? zf - 1.2 : -zf - 0.1, s > 0 ? zf + 0.1 : -zf + 1.2, P[0], P[1], P[2], 0.25), 0.05, { lip: 1.3 }).out());
      out.push({ mat: "gsxCavity", geo: gsxTurnZ([[zf - 0.28, P[2] + 0.04], [zf - 0.28, P[3] - 0.02], [zf - 0.3, P[3] - 0.02], [zf - 0.3, P[2] + 0.04], [zf - 0.28, P[2] + 0.04]], P[0], P[1], 48) });
    }
  });
  return gsxByMat(out);
}
// the thumb safety on SAFE: both levers, the pads' ridges, the pivot's head on the left
function gsxCsxThumb() {
  var K = GSX_CSXPT.saf, S = GSXS, out = [], o = function (x) { return gsxCsxSmooth(K.out, x); };
  [["L", -1], ["R", 1]].forEach(function (q) {
    var L = K[q[0]], s = q[1], sh = gsxCsxSafShape(q[0]), lev = gsxCsxLever(sh, s, o, gsxCsxSafIn, 0.4);
    var a = L.top[0], b = L.top[1], sl = (b[1] - a[1]) / (b[0] - a[0]), cs = 1 / Math.sqrt(1 + sl * sl);
    var gr = { f: function (x, y, z) {
      var v = (a[1] + (x - a[0]) * sl - y) * cs, k = Math.max(0, Math.min(K.n - 1, Math.round((v - K.pit) / K.pit)));
      return Math.max(Math.hypot(v - K.pit - k * K.pit, s * z - o(x) - 0.03) - 0.17, sh.d(x, y) + 0.3, b[0] + 0.6 + v * 0.55 - x);
    }, b: [b[0] - 0.5, b[1] - 5.5, s > 0 ? 12 : -15, a[0] + 0.5, a[1] + 0.5, s > 0 ? 15 : -12] };
    var f = S.sub(lev, 0.04, gr);
    if (L.piv) { var PV = L.piv; f = S.union(f, { f: function (x, y, z) { var u = s * z, zf = o(PV[0]); return gsxSdRmax(Math.hypot(x - PV[0], y - PV[1]) - PV[2], Math.max(u - zf - 0.3, zf - 1.0 - u), 0.3); }, b: [PV[0] - 2, PV[1] - 2, s > 0 ? 7 : -12, PV[0] + 2, PV[1] + 2, s > 0 ? 12 : -7] }); }
    out = out.concat(gsxPart().sdf("black", f, 0.06, { lip: 1.3 }).out());
  });
  return gsxByMat(out);
}
// the release: the stippled button on the left in its recess, the catch's plate and slotted cap on the right
function gsxCsxRelease() {
  var K = GSX_CSXPT.rel, S = GSXS, base = gsxCsxFrSdfC().base, RL = K.L, RR = K.R, out = [];
  var zL = gsxBgFaceZ(base.f, RL.c[0], RL.c[1], -1), zR = gsxBgFaceZ(base.f, RR.c[0], RR.c[1], 1), zf = zL - RL.up;
  var tb = gsxBgTear(RL.c, RL.c[2], RL.t, RL.t[2]);
  var btn = { f: function (x, y, z) { return gsxSdRmax(tb(x, y), Math.max(zf - z, z - (zL + RL.dep + 0.2)), 0.45); }, b: [30.5, -46.5, zf - 0.5, 46.0, -34.5, zL + RL.dep + 0.6] };
  var tx = function (x, y, z, nx, ny, nz) { return tb(x, y) < -0.55 && nz < -0.5 ? [1, 3, 0.4, 0.85] : [1, 2, 0.4, 0.05]; };
  out = out.concat(gsxPart().sdf("polymer", btn, 0.06, { lip: 1.3, tex: tx }).out());
  out.push({ mat: "gsxCavity", geo: gsxTurnZ([[zL + RL.dep - 0.02, 0], [zL + RL.dep - 0.02, RL.c[2] + RL.gap], [zL + RL.dep - 0.04, RL.c[2] + RL.gap], [zL + RL.dep - 0.04, 0]], RL.c[0], RL.c[1], 48) });
  var tp = gsxBgTear(RR.c, RR.c[2], RR.t, RR.t[2]), C = RR.cap, zp = zR - 0.15;
  var pl = { f: function (x, y, z) { return gsxSdRmax(tp(x, y), Math.max(z - zp, (zR - RR.dep) - z), 0.25); }, b: [31.0, -46.0, zR - RR.dep - 0.3, 45.5, -35.0, zp + 0.3] };
  pl = S.sub(pl, 0.05, { f: function (x, y, z) { return Math.max(Math.hypot(x - C[0], y - C[1]) - C[3], z - (zp + 1)); }, b: [C[0] - 3.2, C[1] - 3.2, zp - 2, C[0] + 3.2, C[1] + 3.2, zp + 1] });
  out = out.concat(gsxPart().sdf("gsxSatin", pl, 0.06, { lip: 1.3 }).out());
  var cap = { f: function (x, y, z) {
    var d = Math.hypot(x - C[0], y - C[1]) - C[2], f = gsxSdRmax(d, Math.max(z - (zp + 0.2), (zp - 1.2) - z), 0.2), sd = Math.min(Math.abs(y - RR.sl[0]), Math.abs(y - RR.sl[1])) - 0.2;
    return Math.max(f, -Math.max(sd, (zp - 0.15) - z, d + 0.35));
  }, b: [C[0] - 2.6, C[1] - 2.6, zp - 1.5, C[0] + 2.6, C[1] + 2.6, zp + 0.5] };
  out = out.concat(gsxPart().sdf("steel", cap, 0.05, { lip: 1.3 }).out());
  out.push({ mat: "gsxCavity", geo: gsxTurnZ([[zp - 0.6, C[2] + 0.02], [zp - 0.6, C[3] - 0.02], [zp - 0.62, C[3] - 0.02], [zp - 0.62, C[2] + 0.02], [zp - 0.6, C[2] + 0.02]], C[0], C[1], 48) });
  return gsxByMat(out);
}
// S&W's flat-faced trigger: the fan, its two pins, the safety blade in its face
function gsxCsxTrigger(ce) {
  var K = GSX_CSXPT.trg, E = GSX_CSXPT.trge, S = GSXS, sh = S.shape(gsxCurve(ce ? E.pts : K.pts, true, 0.15), 0.06), B = K.blade, out = [], f;
  var body = S.extrude(sh, K.hw, 0.6);
  if (ce) {
    // the E-Series' blade: its outline extruded, rounded, out of slits in the face beside it
    var bs = gsxShape(E.bl, 0, 0.05), bw = E.bw;
    var blade = { f: function (x, y, z) { return gsxSdRmax(bs.d(x, y), Math.abs(z) - bw, 0.25); }, b: [bs.b[0] - 0.4, bs.b[1] - 0.4, -bw - 0.4, bs.b[2] + 0.4, bs.b[3] + 0.4, bw + 0.4] };
    f = S.sub(S.union(body, blade), 0.05, { f: function (x, y, z) { var d = sh.d(x, y); return Math.max(Math.abs(Math.abs(z) - bw - 0.08) - 0.06, bs.d(x, y) - 0.1, -d - 1.0, d - 0.3); }, b: [bs.b[0] - 0.5, bs.b[1] - 0.5, -bw - 0.5, bs.b[2] + 0.5, bs.b[3] + 0.5, bw + 0.5] });
  } else {
    // the blade: a strip of the face standing in front of it (the face read by marching the outline's field forward)
    var bl = { f: function (x, y, z) { var d = sh.d(x, y); return Math.max(d - B[3], Math.abs(z) - B[2], y - B[0], B[1] - y, -d - 2.0, 56.0 - x); }, b: [56.0, B[1] - 0.5, -B[2] - 0.5, 61.0, B[0] + 0.5, B[2] + 0.5] };
    f = S.sub(S.union(body, bl), 0.05, { f: function (x, y, z) { var d = sh.d(x, y); return Math.max(Math.abs(Math.abs(z) - B[2] - 0.08) - 0.06, -d - 1.2, d - B[3] - 0.1, y - B[0] - 0.2, B[1] - 0.2 - y, 55.5 - x); }, b: [55.5, B[1] - 1, -B[2] - 1, 61.5, B[0] + 1, B[2] + 1] });
  }
  // the E-Series' pockets, sunk in each side, their walls drawn in (moulded): the traced line is the middle of the
  // wall, which reads 0.25 to 0.38 wide on the side photographs (0.15 out at the face, 0.15 in at the floor)
  if (ce) GSX_CSXPT.trge.pk.forEach(function (L) {
    var D = GSX_CSXPT.trge.dep, ps = S.shape(gsxCurve(L, true, 0.12), 0.05);
    f = S.sub(f, 0.06, { f: function (x, y, z) { var t = (K.hw - Math.abs(z)) / D; return Math.max(ps.d(x, y) - 0.15 + 0.3 * t, K.hw - D - Math.abs(z)); }, b: [ps.b[0] - 0.5, ps.b[1] - 0.5, -K.hw - 0.5, ps.b[2] + 0.5, ps.b[3] + 0.5, K.hw + 0.5] });
  });
  // smooth moulded polymer: its faces read lighter than the frame's side on every photograph of both (as the Bodyguard
  // 380's do), and the E-Series' carries ejector-pin rings and moulded numerals in its pockets
  out = out.concat(gsxPart().sdf("gsxSmoothPoly", f, 0.06, { lip: 1.3 }).out());
  var b2 = new U();
  K.pins.forEach(function (n) {
    var zr = K.hw + 0.02;
    b2.add("steel", gsxTurnZ([[-zr, 0], [-zr, n[2]], [zr, n[2]], [zr, 0]], n[0], n[1], 28));
    [1, -1].forEach(function (s) { b2.add("gsxCavity", gsxTurnZ(s > 0 ? [[zr - 0.01, n[2]], [zr - 0.01, n[3]], [zr - 0.03, n[3]], [zr - 0.03, n[2]], [zr - 0.01, n[2]]] : [[-zr + 0.03, n[2]], [-zr + 0.03, n[3]], [-zr + 0.01, n[3]], [-zr + 0.01, n[2]], [-zr + 0.03, n[2]]], n[0], n[1], 32)); });
  });
  return gsxByMat(out.concat(b2.build()));
}
// the hammer: its ring and the serrations round its back, the body down into the channel
function gsxCsxHammer() {
  var K = GSX_CSXPT.ham, S = GSXS, sh = S.shape([gsxCurve(K.pts, true, 0.12), gsxCurve(K.hole, true, 0.12)], 0.05), SR = K.ser;
  var a0 = SR[3] * Math.PI / 180, a1 = SR[4] * Math.PI / 180, st = SR[5] / SR[2];
  var ser = { f: function (x, y, z) {
    var dx = x - SR[0], dy = y - SR[1], a = Math.atan2(dy, dx); if (a < 0) a += 2 * Math.PI;
    var k = Math.round((a - a0) / st), ak = a0 + k * st, r = Math.hypot(dx, dy);
    if (ak > a1) ak = a1; if (ak < a0) ak = a0;
    var px = SR[0] + (SR[2] + 0.05) * Math.cos(ak), py = SR[1] + (SR[2] + 0.05) * Math.sin(ak);
    return Math.max(Math.hypot(x - px, y - py) - 0.22, Math.abs(z) - K.hw - 1, SR[2] - 0.9 - r);
  }, b: [SR[0] - SR[2] - 1, SR[1] - SR[2] - 1, -K.hw - 1, SR[0] + SR[2] + 1, SR[1] + SR[2] + 1, K.hw + 1] };
  return gsxByMat(gsxPart().sdf("black", S.sub(S.extrude(sh, K.hw, 0.5), 0.05, ser), 0.05, { lip: 1.3 }).out());
}
// the pins' ends: steel, a hair under the frame's face in a dark ring
function gsxCsxPins() {
  var fb = gsxCsxFrSdfC().f.f, b = new U();
  GSX_CSXPT.pins.forEach(function (n) {
    var s = n[3], zf = gsxBgFaceZ(fb, n[0], n[1], s), z0 = zf - s * 0.05, z1 = zf - s * 3.0, r = n[2];
    var pr = s > 0 ? [[z1, 0], [z1, r], [z0 - 0.1, r], [z0, r - 0.1], [z0, 0]] : [[z0, 0], [z0, r - 0.1], [z0 + 0.1, r], [z1, r], [z1, 0]];
    b.add("steelBright", gsxTurnZ(pr, n[0], n[1], 32));
    var zr = zf - s * 0.02;
    b.add("gsxCavity", gsxTurnZ(s > 0 ? [[zr - 0.02, r + 0.01], [zr - 0.02, r + 0.3], [zr, r + 0.3], [zr, r + 0.01], [zr - 0.02, r + 0.01]] : [[zr, r + 0.01], [zr, r + 0.3], [zr + 0.02, r + 0.3], [zr + 0.02, r + 0.01], [zr, r + 0.01]], n[0], n[1], 40));
  });
  return b.build();
}
// S&W's base plate under the frame's foot (the 10-round magazine sits flush)
function gsxCsxPad() {
  var K = GSX_CSXPT.pad, S = GSXS, x0 = K.x[0], x1 = K.x[1], y0 = gsxCsxFootL(x0), y1 = gsxCsxFootL(x1), th = K.th;
  var sh = gsxShape([[x0, y0 - 0.15, K.r[0]], [x1, y1 - 0.15, K.r[1]], [x1, y1 - 0.15 - th, K.r[1]], [x0, y0 - 0.15 - th, K.r[0]]], 0, 0.1);
  return gsxPart().sdf("polymer", S.extrude(sh, K.hw, 0.9), 0.18, { lip: 1.3 }).out();
}
// the E-Series' short grip adapter: its side outline (the top under the heel, its step and the foot; the front; the
// band's foot; the notch; the block under the heel; the back) extruded flush with the frame's foot
function gsxCsxAdapter() {
  var K = GSX_CSXPT.ad, S = GSXS, F = gsxCsxFootL, g = 0.15, B = K.back, Fr = K.front, bl = function (x) { return K.blk[0] + K.blk[1] * (x - K.blk[2]); };
  var pts = [[B[0][0], B[0][1], 0.6], [-13.1, -90.1 - g, 0], [-11.9, F(-11.9) - g, 0], [Fr[0][0], Fr[0][1], 0.4]]
    .concat(Fr.slice(1).map(function (p) { return [p[0], p[1], 0]; }))
    .concat([[K.fb, F(K.fb) - K.band, 0.3], [K.nx, F(K.nx) - K.band, 0.3], [K.nx, bl(K.nx), K.fc], [B[1][0], bl(B[1][0]), K.rc], [B[1][0], B[1][1], 0]]);
  var sh = gsxShape(pts, 0, 0.08);
  return gsxPart().sdf("polymer", { f: function (x, y, z) { return gsxSdRmax(sh.d(x, y), Math.abs(z) - K.hw, K.r); }, b: [sh.b[0] - 0.5, sh.b[1] - 0.5, -K.hw - 0.5, sh.b[2] + 0.5, sh.b[3] + 0.5, K.hw + 0.5] }, 0.12, { lip: 1.3 }).out();
}
// the 12-round magazine's base plate under the E-Series' adapter, tilted with the foot
function gsxCsxPadE() {
  var K = GSX_CSXPT.pade, S = GSXS, F = gsxCsxFootL, x0 = K.x[0], x1 = K.x[1];
  var sh = gsxShape([[x0, F(x0) - K.top, 0.3], [x1, F(x1) - K.top, 0.3]].concat(K.low.map(function (p) { return [p[0], p[1], 0]; }), [[K.rb[0], K.rb[1], 0.4]]), 0, 0.08);
  return gsxPart().sdf("polymer", { f: function (x, y, z) { return gsxSdRmax(sh.d(x, y), Math.abs(z) - K.hw, 0.6); }, b: [sh.b[0] - 0.5, sh.b[1] - 0.5, -K.hw - 0.5, sh.b[2] + 0.5, sh.b[3] + 0.5, K.hw + 0.5] }, 0.12, { lip: 1.3 }).out();
}
// S&W's frame parts where the build carries S&W's frame: the trigger, both levers, the release, the pins, the thumb
// safety and the hammer (new parts), the magazine set in S&W's well on S&W's base plate; the platform's take-down lever
// has no place on the CSX (its slide stop is the take-down pin)
function gsxCsxFrameParts(P, t) {
  var by = function (k) { for (var i = 0; i < P.length; i++) if (P[i] && P[i].key === k) return P[i]; return null; };
  var cache = function (k, fn) { return H("pistol/csx/fr/" + k, function () { return gsxBgTry("csx " + k, fn); }); };
  var put = function (k, geo) { var p = by(k); if (p && geo) p.geo = geo; return p; };
  var uid = function (p) { return (p && p.geo && p.geo[0] && p.geo[0].geo && p.geo[0].geo.uuid) || "x"; };
  var ce = /^csxe/.test(gsxCsxFrTag(t)), FT = GSX_CSXPT.fit;
  var tr = Ko(t, "trigger"); if (!tr || /^gx-tr-factory(-flat)?$/.test(tr.id)) put("trigger", cache(ce ? "trigger-e" : "trigger", function () { return gsxCsxTrigger(ce); }));
  if (!Ko(t, "controls")) {
    put("slide-stop", cache("stop", gsxCsxStop));
    for (var i = P.length - 1; i >= 0; i--) if (P[i] && P[i].key === "slide-lock") P.splice(i, 1);
  }
  put("mag-catch", cache("release", gsxCsxRelease));
  put("frame-pins", cache("pins", gsxCsxPins));
  if (!by("thumb-safety")) {
    var tg = cache("thumb", gsxCsxThumb);
    if (tg) P.push({ key: "thumb-safety", name: "Thumb safety", group: "Frame", blurb: "S&W's ambidextrous thumb safety, a lever each side under the beavertail. Pushed up, as here, it is on SAFE; pushed down, FIRE.", geo: tg, explode: [-44, 6, 0], at: [0, 0, 0] });
  }
  if (!by("hammer")) {
    var hg = cache("hammer", gsxCsxHammer);
    if (hg) P.push({ key: "hammer", name: "Hammer", group: "Frame", blurb: "The CSX's exposed hammer with its ring spur, serrated round its back to thumb it.", geo: hg, explode: [-30, 30, 0], at: [0, 0, 0] });
  }
  if (ce && !by("grip-adapter")) {
    var ag = cache("adapter", gsxCsxAdapter);
    if (ag) P.push({ key: "grip-adapter", name: "Grip adapter", group: "Frame", blurb: "S&W's modular grip adapter under the frame, here the short one, sizing the grip as a micro-compact. S&W ships the E-Series with adapters and 12, 15 and 17-round magazines, to size it up to a compact.", geo: ag, explode: [0, -16, 0], at: [0, 0, 0] });
  }
  if (ce) Object.keys(FT).forEach(function (k) {
    var p = by(k); if (!p || !p.geo || !p.geo.length) return;
    var b = gsxMpBox(p), a = p.at || [0, 0, 0], B = FT[k], g0 = p.geo;
    var sc = [0, 1, 2].map(function (i) { return (B[i + 3] - B[i]) / Math.max(1e-6, b[i + 3] - b[i]); });
    p.geo = H("pistol/csx/fit/" + k + "/" + uid(p), function () {
      return gsxPsMoved(g0, 0, 0, function (x, y, z) { return [x, y, z].map(function (u, i) { return B[i] + (u - b[i]) * sc[i] - (a[i] || 0); }); });
    });
  });
  var mg = by("magazine"), Q = GSX_CSXFR, MG = ce ? GSX_CSXPT.mage : GSX_CSXPT.mag;
  if (mg && mg.geo) {
    var g2 = mg.geo;
    mg.geo = H("pistol/csx/mag/" + (ce ? "e/" : "") + uid(mg), function () {
      var tg2 = Math.tan(MG.ga * Math.PI / 180), tb2 = Math.tan(Q.ang * Math.PI / 180), ml = Q.ml;
      var g = gsxPsMoved(g2, 0, 0, function (x, y, z) {
        var u = x - (MG.f[0] + (y - MG.f[1]) * tg2), Y = y + MG.dy, az = Math.abs(z);
        var Z = az > MG.zk ? (z < 0 ? -1 : 1) * (MG.zk + (az - MG.zk) * MG.zs) : z;
        var xAt = function (Yv) { return ml[0] - MG.cl + (Yv - ml[1]) * tb2 + MG.k * u; };
        if (ce) {
          // the E-Series' 12-round body runs on down through the adapter to its base plate: the stand-in's walls
          // stretched from ys down to its floor plate's top (yw) so they meet the plate, the floor plate folded flat
          // there inside them, the back kept over the plate's rear edge (the rake would carry it into the block)
          var top = function (Xv) { return gsxCsxFootL(Xv) - GSX_CSXPT.pade.top + 0.1; }, F = MG.footE;
          if (Y >= MG.ys) return [xAt(Y), Y, Z];
          var c0 = top(xAt(Y));
          if (Y >= MG.yw) { var Y2 = MG.ys + (Y - MG.ys) * (MG.ys - c0) / (MG.ys - MG.yw); return [Math.max(xAt(Y2), F[0]), Y2, Z]; }
          var Xc = Math.min(F[1], Math.max(F[0], xAt(c0)));
          return [Xc, top(Xc), Math.min(F[2], Math.max(-F[2], Z))];
        }
        var X = xAt(Y);
        if (Y >= MG.cut) return [X, Y, Z];
        return [Math.min(MG.foot[1], Math.max(MG.foot[0], X)), MG.cut, Math.min(MG.foot[2], Math.max(-MG.foot[2], Z))];
      });
      return gsxByMat(g.concat(gsxBgTry("csx pad", ce ? gsxCsxPadE : gsxCsxPad) || []));
    });
  }
}
// the parts' own words on the CSX (S&W's page: single action, aluminium alloy frame, flat-faced trigger with an
// integrated safety, ambidextrous thumb safety and elongated slide stop, a release button for each side; Outdoor Life:
// the slide stop's pin is the take-down pin, the 10-round flush magazine and the 12-round one with its grip sleeve
// spacer). The platform's words for a polymer striker pistol are wrong on it; they stay where the build carries
// another make's frame, trigger or magazine.
var GSX_CSXW = {
  slide: [", cocks the striker and", ", cocks the hammer and"],
  frame: [null, "Aluminium alloy frame, matte black: the serialised part, and legally the firearm. No accessory rail; the polymer back strap (palm swell fitted, interchangeable) carries the stippled grip."],
  striker: ["Firing pin", "Spring-loaded firing pin in the slide, struck by the hammer."],
  "rear-sight": ["the Factory white-dot sights", "S&W's white-dot sights, a dot each side of its square notch"],
  "front-sight": ["the Factory white-dot sights", "S&W's white-dot sights"],
  "slide-stop": [null, "Ambidextrous, a lever each side; its cross pin is the take-down pin. It locks the slide open after the last round: thumb it down, or pull the slide back, to release."],
  "mag-catch": [null, "Stippled button behind the trigger guard, on the left as shipped; S&W lists a release button for each side. Press to drop the magazine."],
  "frame-pins": [null, "Steel pins through the frame that hold the fire control parts inside it."],
  magazine: [null, "S&W's 10-round flush magazine on its base plate. The 12-round one sits lower, with a grip sleeve spacer."],
  trigger: [null, "S&W's flat-faced single-action trigger with its integrated safety blade: the pull only releases the cocked hammer."],
  "trigger-bar": [null, "Links the trigger to the sear: the pull trips the sear and lets the cocked hammer fall."],
  "trigger-housing": ["Fire control housing", "Holds the hammer's sear at the back of the frame, and the steel ejector that kicks the empty case out through the port."]
};
// the E-Series' own (S&W's page: "extensive grip texture coverage", 12, 15 and 17-round magazines, "Newly enhanced
// E-series trigger that has a light, clean break, and an improved reset", a straighter pull to the rear)
var GSX_CSXWE = {
  frame: [null, "Aluminium alloy frame in a flat black finish: the serialised part, and legally the firearm. No accessory rail; stippled panels on the back strap and round the front strap cover much of the grip."],
  magazine: [null, "S&W's 12-round magazine on its base plate, under the short grip adapter. The E-Series ships with 12, 15 and 17-round magazines."],
  trigger: [null, "S&W's E-Series trigger: flat faced, two pockets sunk in each side, its safety blade standing out of the face, furthest at its foot. S&W gives it a light, clean break, an improved reset and a straighter pull to the rear; single action, the pull only releases the cocked hammer."]
};
function gsxCsxWords(P, t) {
  var ce = /^csxe/.test(gsxCsxFrTag(t)), W = ce ? Object.assign({}, GSX_CSXW, GSX_CSXWE) : GSX_CSXW, fr = !!gsxCsxFrTag(t), own = function (k, re) { var q = Ko(t, k); return !q || re.test(q.id); };
  P.forEach(function (p) {
    if (!p) return;
    var w = W[p.key];
    if (!w) return;
    // the sights' words where S&W's sights are drawn (the platform names them "Factory")
    if (p.key === "rear-sight" || p.key === "front-sight") { if (typeof p.blurb === "string") p.blurb = p.blurb.replace(w[0], w[1]); return; }
    if (!fr) return;
    if (p.key === "slide") { if (typeof p.blurb === "string") p.blurb = p.blurb.replace(w[0], w[1]); return; }
    if (p.key === "trigger" && !own("trigger", /^gx-tr-factory(-flat)?$/)) return;
    if (p.key === "magazine" && !own("magazine", ce ? /^gx-mag-s12$/ : /^gx-mag-slim10s$/)) return;
    if (p.key === "slide-stop" && Ko(t, "controls")) return;
    if (w[0]) p.name = w[0];
    p.blurb = w[1];
    if (p.key === "trigger") p.gsxOwnBlurb = true;
  });
}
// test hook (automated browsers only)
try { if (typeof window !== "undefined" && typeof navigator !== "undefined" && navigator.webdriver) window.__gsxCsxFr = { FR: GSX_CSXFR, frame: gsxCsxFrame, sdf: gsxCsxFrSdf, body: gsxCsxFrBody, tag: gsxCsxFrTag, S: GSXS }; } catch (e) {}
