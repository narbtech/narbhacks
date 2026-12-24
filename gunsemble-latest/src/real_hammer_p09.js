// Gunsemble photoreal pass, hammer-fired pistol: the CZ P-09 C Nocturne (featured build), 2026-12-23. Drawn after CZ's
// own right- and left-side product photos of the P-09 C Nocturne (czfirearms.com; shape and proportions only, no
// markings, logos or the grip's medallion drawn). On the P-09 the slide rides inside the frame, as on a CZ 75: the
// polymer frame's walls come up the slide's sides to 4 mm under the bore line, the slide is narrower below that.
// The frame is one moulding: a long beavertail over a deep web; a grip raked 16.5 degrees with the Nocturne's
// stippled panels (traced off the photo, smooth bands between them), a stippled backstrap insert running
// down to the lanyard loop and stippled panels along the front strap; a squared guard, serrated in front, undercut
// behind; a deep dust cover with a stippled finger rest over the trigger and a short rail with one slot. The slide
// leans back at the top of its rear face; fifteen serrations at the rear (cut short by the long extractor on the
// right), five deep slanted slots in front that run up over the top edge. Ambidextrous decocking paddles with a
// thumb ledge, the slide stop lever on the left (its pin head on the right), a ribbed magazine button on the left
// and its flush end on the right; the curved DA/SA trigger. Base pad with a stippled face, filling the frame's
// cut-out. Photo scale: the right photo's quarter-size pixels (u, v) map as x = (u - 353.5) * 0.1455 (the camera
// is turned 12.7 degrees toward the muzzle, so lengths are foreshortened against heights), y = (462.8 - v) * 0.1419,
// with the slide's top on the platform's 12.6 (the photo's bore sits 2.8 mm higher in the slide; the barrel stays on
// the platform's bore line). CZ lists 7.3 in overall, 5.4 in high, 1.5 in wide and a 3.74 in barrel; the slide is
// 166 mm (J5 answers GSX_P09.len while a P-09 builds; hooks.py sets GSX_P09ON from the frame copy's p.gsxP09).
var GSX_P09 = {
  len: 166,                 // slide length (the platform's short slide is 190)
  top: -4.2, seam: -3.9,    // the frame walls' top along the slide; the slide's visible lower edge
  dc: -20.2, railY: -29.7, railX0: 116.8, railX1: 166.4, slot: 156.1,
  guardFront: 112.8,
  wTop: 13.4, wGrip: 15.8, wGuard: 5.0, chan: 10.45, slideLow: 10.2,
  frontDx: 12.5,            // the front sight sits at the nose (photo: 154.5-165)
  trigPin: [86.8, -27.5], stopPin: [72.0, -13.3],
  // the grip's stippled panels, traced off the right photo (its stipple found by local contrast, then outlined):
  // the upper panel with its slash and the pin it goes round; the long pair and the band under them (one outline,
  // split by smooth bands 1.8 mm wide); the medallion's place stippled over (no logo or medallion drawn)
  panUp: [[16.6, -26.7], [48.2, -26.4], [50.4, -28.6], [42.8, -36.7], [39.4, -42.5], [37.6, -44.2], [13.4, -54.3], [11.2, -52.6], [12.6, -34.0], [14.6, -28.0]],
  panLo: [[8.0, -59.7], [36.0, -48.6], [37.9, -50.6], [37.0, -53.8], [34.4, -54.6], [34.0, -64.2], [27.4, -85.8], [26.2, -89.0], [23.6, -100.8],
    [-1.9, -100.8], [-3.3, -99.3], [-3.0, -97.1], [-1.1, -92.1], [0.1, -89.3], [0.5, -85.2]],
  bands: [[12.0, -43.3, 27.4, -37.5], [21.8, -53.0, 15.3, -82.8], [-3, -89.8, 29, -87.2]],
  medal: [13.3, -88.7, 6.3],    // where CZ's medallion sits (not drawn)
  deckX1: 60.2                   // the optic cut's front end, just behind the port (60.5)
};
var GSX_P09ON = 0;
function gsxP09Try(name, fn) { return gsxPs90Try("p09-" + name, fn); }
function gsxP09Seg(px, py, b) {
  var dx = b[2] - b[0], dy = b[3] - b[1], t = Math.max(0, Math.min(1, ((px - b[0]) * dx + (py - b[1]) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(px - b[0] - t * dx, py - b[1] - t * dy);
}
// stipple weight of the traced side panels at (x, y), 0..1 (full 0.75 mm inside their edges)
function gsxP09Panel(x, y) {
  var F = GSX_P09;
  if (y > -25 || y < -102 || x > 52 || x < -5) return 0;
  if (!F.shUp) { F.shUp = gsxShape(F.panUp, 0.8, 0.25); F.shLo = gsxShape(F.panLo, 0.8, 0.25); }
  var d = Math.min(F.shUp.d(x, y), F.shLo.d(x, y));
  F.bands.forEach(function (b) { d = Math.max(d, 0.9 - gsxP09Seg(x, y, b)); });
  // (CZ's medallion seat on the lower panel is left stippled: no markings or medallions)
  d = Math.max(d, 2.0 - Math.hypot(x - 14.0, y + 29.8));
  return gsxSs(0.15, 0.75, -d);
}
// grip lines (traced): backstrap and front strap below the web
function gsxP09Back(y) { return -1.8 + 0.2885 * (y + 62); }
function gsxP09Front(y) { return 53.9 + 0.2653 * (y + 62); }
// stippled bands beside the traced panels: the backstrap insert (6.5 mm along the back) and the two panels along the front
// strap (15 mm, split at y -88.5)
function gsxP09Bands(x, y) {
  var b = 0, f = 0;
  if (y < -47 && y > -116) { var d = x - gsxP09Back(y); b = gsxSs(-1, 0.5, d) * (1 - gsxSs(5.6, 7.0, d)) * gsxSs(-47, -53, y); }
  if (y < -66.4 && y > -104) {
    var e = gsxP09Front(y) - x;
    f = gsxSs(0.6, 1.8, e) * (1 - gsxSs(14.2, 15.4, e)) * gsxSs(-66.4, -67.6, y) * (1 - gsxSs(-103, -104, y)) * (1 - gsxSs(-87.2, -88.0, y) * (1 - gsxSs(-89.0, -89.8, y)));
  }
  return Math.max(b, f);
}
// ---- frame
function gsxP09Frame() {
  var S = GSXS, F = GSX_P09, TP = F.trigPin, dc = F.dc, RY = F.railY;
  // side outline (traced): the walls' top along the slide, the nose, the dust cover's lower edge, the guard, the
  // undercut, the front strap, the bottom with the cut-out the base pad fills, the backstrap insert, the web, the
  // beavertail and the frame's rear walls round the hammer
  var outer = S.fillet([[-2.0, -4.2, 1], [166.4, -4.2, 1.0], [166.4, -20.2, 1.5], [116.8, -20.2, 2.5], [114.7, -30.8, 4], [113.6, -32.2, 3],
    [112.8, -33.7, 6], [112.8, -47.8, 6], [113.1, -56.4, 3], [114.3, -60.3, 2], [114.1, -62.5, 1.5], [111.7, -63.7, 2.5], [88.5, -63.5, 6],
    [79.5, -63.2, 10], [72.2, -60.9, 10], [65.0, -58.5, 6], [62.2, -57.6, 2.5], [60.6, -57.2, 1.5], [57.0, -58.6, 6], [53.9, -62.0, 20],
    [49.7, -76.2, 30], [45.5, -90.4, 30], [43.4, -97.5, 15], [42.6, -104.6, 6], [42.1, -108.6, 1.2], [22.6, -108.6, 1.5], [20.6, -104.8, 2],
    [1.5, -104.8, 2], [-1.1, -108.7, 1.5], [-6.3, -108.7, 1.2], [-6.6, -115.0, 1.2], [-13.3, -115.0, 3], [-14.9, -112.4, 6], [-14.9, -107.4, 8],
    [-13.3, -97.5, 30], [-8.8, -83.3, 30], [-4.1, -69.1, 30], [-1.8, -62.0, 20], [0.2, -56.4, 15], [2.8, -50.7, 10], [5.3, -46.4, 8],
    [6.5, -43.6, 8], [6.9, -40.0, 8], [6.5, -36.5, 8], [5.3, -33.7, 6], [3.4, -30.8, 6], [0.9, -28.7, 5], [-2.0, -27.3, 4], [-7.8, -26.8, 6],
    [-12.1, -25.7, 5], [-15.1, -24.2, 4], [-16.4, -22.6, 2.5], [-16.1, -21.2, 2.5], [-14.8, -20.3, 3], [-9.2, -20.0, 5], [-7.1, -18.9, 4],
    [-4.9, -15.9, 4], [-3.3, -12.8, 4], [-2.3, -8.5, 3], [-1.8, -5.3, 1]]);
  // the trigger opening
  var hole = S.fillet([[69.3, -31.4, 2], [100.3, -31.3, 3], [104.5, -32.4, 3], [106.3, -36.2, 3], [106.3, -56.1, 3], [105.0, -58.6, 2.5],
    [102.8, -59.2, 3], [79.5, -59.1, 4], [75.2, -56.9, 6], [69.3, -54.9, 6], [65.0, -53.5, 5], [63.2, -51.8, 4], [62.2, -49.0, 4],
    [62.6, -45.0, 6], [63.8, -40.8, 6], [65.5, -35.1, 5], [67.1, -32.2, 3]]);
  var sh = S.shape([outer, hole], 0.3);
  // half width: walls and dust cover 13.4; the grip 15.8, narrower up at the web and on the beavertail; guard 5;
  // the traced panels set in 0.45
  var w = function (x, y) {
    // the guard's width meets the grip's and the dust cover's over 10-12 mm (a steeper change drew specks at the
    // opening's corners); the grip runs full width up to the opening's rear wall, then flares into the guard bar
    var up = gsxSs(-40, -30, y), grip = 1 - gsxSs(58, 63.5, x);
    var xa = gsxLerp(54, 64, gsxSs(-64, -48, y)), gripL = 1 - gsxSs(xa, xa + 18, x);
    var tang = gsxLerp(F.wTop, gsxLerp(13.2, 9.6, gsxSs(-4, -16, x)), gsxSs(1, -4, x));
    var top = gsxLerp(tang, gsxLerp(14.6, F.wGrip, gsxSs(-36, -52, y)), grip * gsxSs(-21, -35, y) * gsxSs(-14, -6, x));
    var lo = gsxLerp(F.wGuard, gsxLerp(14.6, F.wGrip, gsxSs(-40, -55, y)), gripL);
    return gsxLerp(lo, top, up) - 0.45 * gsxP09Panel(x, y);
  };
  // edge rounding: crisp along the slide, round on the grip (squarer at the bottom, where the pad meets it), guard 2.2
  var r = function (x, y) {
    var up = gsxSs(-37, -32, y), grip = 1 - gsxSs(58, 63.5, x);
    var top = gsxLerp(0.6, gsxLerp(1.2, 4.2, grip * gsxSs(-22, -34, y)), gsxSs(-4.4, -7.5, y));
    var g = gsxLerp(1.6, 5.2, gsxSs(-108.4, -102, y));
    return gsxLerp(gsxLerp(2.2, g, grip), top, up);
  };
  var body = S.extrude(sh, w, r);
  // the rail under the dust cover: a neck, the dovetail's bevels out to the full 21.2 mm, the face at railY; its
  // front curving up into the nose
  var RS = gsxShape([[-2, dc + 0.9], [8.9, dc + 0.9], [8.9, -23.4, 0.2], [10.6, -25.1, 0.2], [10.6, -26.3, 0.2], [7.8, RY, 0.3], [-2, RY]], 0, 0.2);
  var x0 = F.railX0, x1 = F.railX1;
  var rail = {
    f: function (x, y, z) {
      var d = RS.d(Math.abs(z), y), q = Math.max(x0 - x, x - x1 + 3.2 - 3.2 * Math.sqrt(Math.max(0, y - RY) / 9.5));
      return q > 0 && d > 0 ? Math.sqrt(d * d + q * q) : Math.max(d, q);
    },
    b: [x0 - 1, RY - 1, -11.6, x1 + 0.5, dc + 1.5, 11.6]
  };
  var frame = S.blend(1.0, body, rail);
  var cuts = [];
  // the channel the slide's lower part runs in, from its rear face to the nose
  cuts.push(S.box(0, 175, -15.6, 2, -F.chan, F.chan, 0.3));
  // the slot the trigger hangs through, pointed at both ends across the frame and under a ridged roof (no wall of it
  // faces exactly sideways: see the renderer's notes on edge-on slivers)
  cuts.push({
    f: function (x, y, z) {
      var az = Math.abs(z), side = (Math.abs(x - 83) / 11 + az / 4.4 - 1) * 4.1, roof = (y + 21 + 0.6 * az) / 1.166;
      return Math.max(side, roof, -34 - y);
    },
    b: [71, -34, -5, 95, -20, 5]
  });
  cuts.push(S.cyl("z", -20, 20, TP[0], TP[1], 1.7));                                  // trigger pin hole
  // five grooves across the guard's front face
  for (var k = 0; k < 5; k++) { var yg = -40.5 - 3.7 * k; cuts.push(S.box(111.6, 116, yg - 0.55, yg + 0.55, -7, 7, 0.2)); }
  cuts.push(S.box(F.slot - 2.65, F.slot + 2.65, RY - 2, -25.2, -12, 12, 0.3));        // the rail's slot
  // the recess in the top edge over the finger rest (right side), and the slide stop pin's counterbore
  cuts.push({ f: function (x, y, z) { return Math.max((Math.abs(x - 89.55) - 8.65 - 0.375 * (y + 4.3)) * 0.936, -9.1 - y, 12.6 - z); }, b: [80, -9.6, 11.5, 99, -3, 15] });
  cuts.push(S.cyl("z", 12.6, 16, F.stopPin[0], F.stopPin[1], 4.1, 0.3));
  // magazine button pockets: a flush square on the right, the button's well on the left
  cuts.push(S.box(41.0, 55.9, -54.0, -45.2, 14.3, 18, 0.6), S.box(40.0, 55.4, -56.3, -45.9, -18, -14.3, 0.6));
  frame = S.sub(frame, 0.4, ...cuts);
  // where the platform's parts stand: the magazine well (raked with the magazine, as on the FNX) and the slots for
  // the cocked hammer through the frame's rear walls
  frame = S.sub(frame, 0.4, S.rotZ(S.box(23.25 - 16.6, 23.25 + 16.6, -153, -9, -12.6, 12.6, 1.0), -12.16, 23.25, -73),
    S.box(-17, 17, -19.6, 2, -4.4, 4.4, 0.4), S.box(-3, 17, -30, 2, -4.4, 4.4, 0.4), S.box(5, 17, -37, 2, -4.4, 4.4, 0.4));
  // moulded texture: the traced panels, the backstrap insert and the front-strap panels; the straps' faces; the
  // finger rest over the trigger
  var tex = function (x, y, zz, nx, ny, nz) {
    if (y > -4.8) return null;
    if (y > -19 && x > 79 && x < 110.8) {
      var fr = Math.max(Math.min(x - 79.7, 110.0 - x, -9.1 - y, y + 18.1), Math.min(x - 98.2, 110.0 - x, -5.8 - y, y + 9.4));
      return Math.abs(nz) > 0.5 && fr > 0 ? [1, 0, 0.75, Math.min(1, fr / 0.6)] : null;
    }
    if (y > -33 || y < -116 || x > gsxP09Front(y) + 3 || (y > -60 && x > 58)) return null;
    var pm = Math.max(gsxP09Panel(x, y), gsxP09Bands(x, y));
    if (Math.abs(nz) < 0.5) {
      var fs = y < -61 && y > -106 && x > gsxP09Front(y) - 4, bs = y < -50 && y > -114.5 && x < gsxP09Back(y) + 4;
      pm = fs || bs ? 1 : 0;
    }
    return pm > 0.02 ? [1, 0, 0.75, pm] : null;
  };
  var out = gsxPart().sdf("metal", frame, 0.6, { lip: 1.2, tex: tex });
  // the lanyard loop under the backstrap insert
  var loop = { f: function (x, y, z) { var a = Math.sqrt((x + 8.7) * (x + 8.7) + (y + 118.1) * (y + 118.1)) - 3.0; return Math.sqrt(a * a + z * z) - 0.8; }, b: [-12.6, -122, -1, -4.8, -114.2, 1] };
  // the pin the upper grip panel goes round (CZ's photo), its head on the smooth ring left in the stipple
  var wp = w(14.0, -29.8) + 0.12;
  return out.sdf("gsxNitride", loop, 0.2, { lip: 1.0 }).kit("gsxNitride", [Q(1.5, -wp, wp, 14.0, -29.8, 14)]).out();
}
// base pad: under the grip from the backstrap insert to the front strap, rising into the frame's cut-out, a stippled
// trapezoid on each side (traced)
function gsxP09Pad(me) {
  var lo = me === 20 ? 12 : 0;
  var o = gsxShape([[-6.3, -108.75, 0.4], [-1.1, -108.75, 0], [1.5, -104.85, 1.5], [20.6, -104.85, 1.5], [22.6, -108.65, 0], [42.1, -108.65, 0.6],
    [42.2, -113.0 - lo, 3], [40.0, -116.2 - lo, 4], [36, -116.9 - lo, 4], [-6.3, -116.9 - lo, 0.8]], 0, 0.25);
  var b = GSXS.extrude(o, 14.8, function (x, y) { return gsxLerp(1.2, 2.6, gsxSs(-110, -115, y)); });
  var tex = function (x, y, z, nx, ny, nz) {
    if (Math.abs(nz) < 0.6) return null;
    var t = (y + 104.8) / -8.8, e = Math.min(x - gsxLerp(2.1, -0.4, t), gsxLerp(20.4, 22.0, t) - x, -105.4 - y, y + 113.6 + lo);
    return e > 0 ? [1, 0, 0.75, Math.min(1, e / 0.6)] : null;
  };
  return gsxPart().sdf("metal", b, 0.4, { lip: 1.0, tex: tex }).out();
}
// trigger: the curved DA/SA blade (traced), its top running up to the pin in front of it
function gsxP09Trigger() {
  var TP = GSX_P09.trigPin, w0 = GSX_P09.wTop - 0.05;
  var o = gsxShape([[76.2, -27.0, 2], [83.5, -23.9, 2.5], [89.6, -25.2, 2.5], [90.2, -29.4, 2], [85.0, -31.6, 2], [84.0, -33.7, 3], [83.3, -36.5, 6],
    [83.2, -39.3, 8], [83.6, -42.2, 8], [84.3, -45.0, 8], [85.6, -47.8, 8], [87.8, -50.7, 6], [89.6, -52.1, 4], [90.9, -53.2, 2], [90.6, -54.4, 1.5],
    [88.5, -54.7, 1.5], [85.3, -53.5, 3], [82.6, -50.7, 6], [80.8, -47.8, 8], [79.8, -45.0, 8], [79.2, -42.2, 8], [78.5, -39.3, 8],
    [78.1, -36.5, 6], [77.2, -33.7, 4], [75.8, -30.6, 2]], 0, 0.15);
  return gsxPart().sdf("gsxNitride", GSXS.extrude(o, 3.0, 1.4), 0.3, { lip: 1.0 })
    .kit("gsxNitride", [Q(1.6, -w0, w0, TP[0], TP[1], 14)]).out();
}
// decocking paddles, both sides: a flat plate round the pivot at the rear, its top-front corner carrying a raised
// thumb ledge
function gsxP09Controls() {
  var S = GSXS, o = gsxShape([[14.0, -7.1, 3], [35.9, -7.5, 3], [37.3, -9.8, 3], [35.6, -13.8, 2.5], [28.9, -19.6, 2], [13.0, -19.2, 3], [11.3, -17.2, 3]], 0, 0.15);
  var ledge = gsxShape([[22.0, -7.4, 1.2], [35.7, -7.6, 2.5], [37.1, -9.8, 2], [36.0, -11.9, 1], [22.4, -11.6, 0.8]], 0, 0.15);
  var out = [];
  [-1, 1].forEach(function (s) {
    out.push(S.extrude(o, 1.2, 0.6, s * 14.6), S.extrude(ledge, 1.0, 0.45, s * 16.6));
  });
  return gsxPart().sdf("gsxNitride", S.union.apply(null, out), 0.3, { lip: 1.0 }).out();
}
// slide stop: on the left a long lever along the frame (round end on the pin, a raised and grooved thumb tab at its
// rear end); on the right only the pin's head in its counterbore
function gsxP09SlideStop() {
  var S = GSXS, P = GSX_P09.stopPin;
  var lever = gsxShape([[76.4, -9.6, 3.5], [73.6, -6.5, 2], [44.2, -6.4, 1.5], [41.2, -8.2, 1.5], [41.4, -13.6, 2], [44.5, -15.3, 3], [64, -15.8, 4],
    [72.6, -17.7, 3.5], [76.4, -15.2, 3.5]], 0, 0.15);
  var tab = gsxShape([[44.0, -6.6, 1], [53.6, -6.6, 1.2], [56.8, -9.6, 1.2], [56.4, -12.6, 1], [44.0, -12.8, 1]], 0, 0.15);
  var g = [];
  for (var k = 0; k < 4; k++) { var xg = 45.6 + 2.2 * k; g.push(S.box(xg - 0.35, xg + 0.35, -13, -6.4, -18.2, -16.6, 0.1)); }
  var left = S.union(S.extrude(lever, 0.85, 0.45, -14.25), S.sub(S.extrude(tab, 0.95, 0.5, -16.0), 0.1, ...g));
  var right = S.cyl("z", 12.4, 13.6, P[0], P[1], 2.4, 0.4);
  return gsxPart().sdf("gsxNitride", S.union(left, right), 0.3, { lip: 1.0 }).out();
}
// magazine catch: the ribbed button on the left, the flush square end on the right
function gsxP09MagRel() {
  var S = GSXS, g = [];
  for (var k = 0; k < 5; k++) { var xg = 43.0 + 2.3 * k; g.push(S.box(xg - 0.4, xg + 0.4, -57, -45, -19.5, -17.9, 0.1)); }
  var left = S.sub(S.box(40.4, 55.0, -55.8, -46.4, -18.4, -14.0, 1.0), 0.1, ...g);
  var right = S.box(41.5, 55.4, -53.4, -45.8, 14.0, 15.25, 0.7);
  return gsxPart().sdf("gsxNitride", S.union(left, right), 0.3, { lip: 1.0 }).out();
}
// extractor: CZ's long external claw on the right, behind the port, with the loaded-chamber indicator's round end
function gsxP09Extractor() {
  var o = gsxShape([[34.0, -2.1, 2.0], [72.6, -2.1, 0.5], [72.6, 2.1, 0.5], [34.0, 2.1, 2.0]], 0, 0.15);
  return gsxPart().sdf("slide", GSXS.extrude(o, 0.7, 0.35, fn.HALF_W - 0.1), 0.25, { lip: 1.0 }).out();
}
// ---- slide
// one slanted groove (one side, s = 1 right, -1 left, 0 both) on the face at half width f, centred at xc at
// height ym, from y0 to y1, leaning `lean` toward the muzzle
function gsxP09Groove(out, xc, ym, y0, y1, f, lean, w, d, side) {
  var t = 0.3, x0 = xc - w / 2;
  var g = Tr(N([[x0 + t, f - d], [x0 + w - t, f - d], [x0 + w, f + 0.02], [x0 + w, f + 1.6], [x0, f + 1.6], [x0, f + 0.02]]), y0, y1);
  g = Px(g, new ut().set(1, lean, 0, -lean * ym, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1));
  if (side >= 0) out.push(g);
  if (side <= 0) out.push(Ur(g));
}
// the optic cover plate following the slide's own top (flat, broad bevels); the base plate's quarter-round profile
// stood 0.9 mm proud of the bevels and read as a lighter strip along the slide
function gsxP09Cover() {
  var t = fn.DECK_Y + 0.05, hw = fn.HALF_W, n = fn.SLIDE_TOP;
  return new U().add("slide", Pe(N([[-12.06, t, 0], [12.06, t, 0], [hw, 8.4, 0], [8.4, n, 1.0], [-8.4, n, 1.0], [-hw, 8.4, 0]], 0), fn.DECK_X0 + 0.15, GSX_P09.deckX1 - 0.15, 0.3))
    .add("steel", de(1.7, 12.2, 12.75, 24, 0, 10), de(1.7, 12.2, 12.75, 54, 0, 10)).build();
}
function gsxP09Slide(t) {
  var F = GSX_P09, e = F.len, r = fn.BREECH_X, n = fn.SLIDE_TOP, hw = fn.HALF_W, lo = F.slideLow, sb = F.seam;
  // section: narrow below the frame walls' top, then the flats up to a broad top bevel
  var a = Pe(N([[-lo, -15.5], [lo, -15.5], [lo, sb - 0.1, 0.25], [hw, sb, 0.3], [hw, 8.4, 0.6], [8.4, n, 1.0], [-8.4, n, 1.0], [-hw, 8.4, 0.6], [-hw, sb, 0.3], [-lo, sb - 0.1, 0.25]]), 0, e, 0.8, 2);
  // inside: open underneath, the breech block solid above the firing pin
  a = Qe(a, bt([q(N([[3, -17], [e - 8, -17], [e - 8, 9.4], [r, 9.4], [r, -5.5], [3, -5.5]]), -8.9, 8.9)]));
  var s = [], lean = 0.262;
  // the rear face leans forward above the frame (4 mm over the visible height)
  s.push(q(N([[-1, sb], [0, sb], [lean * (20 - sb), 20], [-1, 20]]), -20, 20));
  // ejection port on the right and over the top, its lower edge just over the seam
  s.push(q(N([[60.5, -2.3, 1.0], [99.9, -2.3, 2.0], [99.9, 20], [60.5, 20]]), -6.5, 20));
  s.push(le(7.6, e - 9, e + 1, 0, 0, 36), le(3.3, e - 9, e + 1, fn.SPRING_Y, 0, 16), le(2.4, -1, r + 1, 0, 0, 14));
  s.push(X(4, 14, n - 3.4, 20, -20, 20));                                         // rear sight dovetail
  var l = e - 24 + F.frontDx;
  s.push(X(l, l + 10, n - 3, 20, -20, 20));                                       // front sight dovetail, at the nose
  // the optic cut ends just behind the port (the base deck reached 1.5 mm into it)
  if (t === "optic" || t === "longoptic") s.push(X(fn.DECK_X0, F.deckX1, fn.DECK_Y, 20, -20, 20));
  // rear serrations: fifteen, 3.25 mm apart, leaning with the rear face; on the right the last seven stop at the
  // extractor (short ones over and under it)
  for (var k = 0; k < 15; k++) {
    var xc = 3.0 + 3.25 * k;
    if (k < 8) gsxP09Groove(s, xc, 2.2, sb + 0.4, 8.2, hw, lean, 1.5, 0.75, 0);
    else {
      gsxP09Groove(s, xc, 2.2, sb + 0.4, 8.2, hw, lean, 1.5, 0.75, -1);
      gsxP09Groove(s, xc, 2.2, 2.6, 8.2, hw, lean, 1.5, 0.75, 1);
      gsxP09Groove(s, xc, 2.2, sb + 0.4, -2.7, hw, lean, 1.5, 0.75, 1);
    }
  }
  // front: five deep slots leaning 29 degrees toward the muzzle, up the flats and over the top bevel to the top's
  // edge (section: 1.2 deep along the flat, following the bevel)
  var fl = 0.561, sec = N([[hw - 1.2, -1.4], [hw + 2, -1.4], [hw + 2, 15], [7.6, 15], [7.6, 11.5], [hw - 1.2, 7.7]]);
  [121.4, 128.8, 136.3, 143.0, 149.7].forEach(function (xb) {
    var g = Pe(sec, xb - 1.7, xb + 1.7);
    g = Px(g, new ut().set(1, fl, 0, fl * 1.4, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1));
    s.push(g, Ur(g));
  });
  // rear: the top corner chamfered back (under the rear sight's base); nose: the top edge rounded over, the lower
  // front edge broken
  s.push(q(N([[-1, 8.5], [6.3, 13.6], [-1, 13.6]]), -20, 20));
  s.push(q(N([[e - 4.5, n + 0.02], [e - 2.2, n - 0.5], [e - 0.6, n - 1.7], [e + 1, n - 2.6], [e + 1, 20], [e - 4.5, 20]]), -20, 20));
  s.push(q(N([[e - 1.6, -16], [e + 1, -16], [e + 1, -13.4]]), -20, 20));
  a = Qe(a, bt(s));
  return new U().add("slide", a).build();
}
