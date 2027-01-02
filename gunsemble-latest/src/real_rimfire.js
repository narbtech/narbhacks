// Gunsemble realism pass, rimfire (2026-12-07): the barrel band wraps the fore-end's actual section (same U-shaped
// superellipse the stock is lofted from) and the barrel, instead of a square loop that stood off the wood.
function gsxRfBandRing(sec, X, a, s) {
  var pts = [], n = 24, top = 1, right = [];
  for (var k = 0; k <= n; k++) {
    var ph = -Math.PI / 2 + k / n * Math.PI, sn = Math.sin(ph), cs = Math.cos(ph);
    var p = sn > 0 ? (sec.pt || sec.p) : sec.p, w = 2 / p;
    var T = Math.sign(sn) * Math.pow(Math.abs(sn), w), M = Math.pow(Math.abs(cs), w);
    var y = sec.yc + (sec.H + s) * T;
    if (y > top) break;
    right.push([(sec.W * Iie("carbine", X, T) + s) * M, y]);
  }
  var last = right[right.length - 1];
  if (last[1] < top - 0.05) right.push([last[0], top]);
  var arc = mn(0, 0, a + s, 22, 158, 12);
  right.forEach(function (q) { pts.push([q[0], q[1]]); });
  arc.forEach(function (q) { pts.push(q); });
  for (var i = right.length - 1; i >= 1; i--) pts.push([-right[i][0], right[i][1]]);
  return pts;
}
function gsxRfBand() {
  var X = ot.BAND_X, sec = KV("carbine", X), a = W2(X);
  if (!sec) return null;
  var outer = gsxRfBandRing(sec, X, a, 1.8), inner = gsxRfBandRing(sec, X, a, 0);
  var o = new U().add("metal", Pe(je(N(outer, 0), N(inner, 0)), X - 6, X + 6, .6, 2));
  // screw on the left side, a third of the way up the band
  var yS = sec.yc - sec.H * 0.45, T = (yS - sec.yc) / sec.H, wz = sec.W * Iie("carbine", X, T) * Math.pow(1 - Math.pow(Math.abs(T), sec.p), 1 / sec.p);
  o.add("steel", Q(2.6, -wz - 3.2, -wz - 1.4, X, yS, 14));
  return o.build();
}
// the 10/22 stock's section changed shape in one step at the receiver's front (x 0.5): boxy round the action
// (exponents 4.6 below, 6 above), round on the forend (2.4, 4.6), which left a dent in the side once the stock's
// walls round the receiver were kept (real_sculpt.js GSX_SC.walls). The forend's first 30 mm now blend between them.
function gsxRfSec(e, a, b) { return a + (b - a) * gsxSm((e - 0.5) / 30); }
