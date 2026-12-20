// Gunsemble photoreal pass, striker pistol: trigger, slide stop, slide lock, magazine catch and frame pins, placed
// where the reference photograph has them (layout table GSX_PS in real_pistol_slide.js). The trigger hangs from its
// pin with the concave blade of the factory part, and the safety lever in its face is one thin piece whose rear arm
// comes out of the back of the trigger and rests against the frame, as it does on the real pistol at rest.
var GSX_PT = {
  // trigger shoes: side outline below the pin, front face first; `tab` is the lever's front arm
  curved: { hw: 3.7, body: [[84.3, -29.2], [83.9, -33], [83.7, -36.5], [84.2, -38.6], [85.3, -40.6], [87.5, -43], [90, -45.4], [91.6, -46.9, 0.6], [91.6, -48.4, 0.8], [90.4, -50.6, 0.9], [89.3, -50.8], [87.3, -50.2], [85, -48.9], [82.4, -46.9], [80.2, -44.6], [78.5, -42.6], [77.6, -40.6]],
    tab: [[85.6, -39.4], [88, -41.8], [90.5, -44.3], [92.3, -46.4, 0.5], [92.6, -47.7, 0.5], [91.8, -48.8, 0.5], [90.6, -48.2], [87, -44.5], [83.5, -41.5]] },
  flat: { hw: 3.7, body: [[84.3, -29.2], [84.2, -33, 2], [88.0, -49.2, 0.8], [89.4, -50.4, 0.5], [89.1, -51.3, 0.5], [83.6, -51.0, 1.2], [82.4, -49.6], [79.0, -41.5]],
    tab: [[85.3, -34.6, 0.4], [86.5, -34.5, 0.4], [89.9, -49.0, 0.5], [89.2, -50.1, 0.4], [88.2, -49.6], [85.0, -41.5]] },
  straight: { hw: 4.3, body: [[84.3, -29.2], [84.2, -33, 2], [85.4, -50.4, 0.7], [84.9, -51.2, 0.5], [80.4, -51.2, 0.9], [79.6, -50.2], [78.2, -40]],
    tab: [[85.1, -36, 0.4], [86.3, -36, 0.4], [87.0, -49.8, 0.5], [86.3, -50.7, 0.4], [85.4, -50.2], [84.0, -41.5]] },
  hook: { hw: 3.7, body: [[84.3, -29.2], [84.2, -33, 2], [86.6, -47.0, 1.6], [89.9, -49.9, 0.6], [89.5, -51.4, 0.6], [82.8, -51.2, 1.2], [80.8, -47.2], [78.6, -41]],
    tab: [[85.2, -35, 0.4], [86.4, -35, 0.4], [88.2, -46.3, 1.2], [90.7, -49.3, 0.5], [90.0, -50.4, 0.4], [87.5, -47.8], [84.6, -41.5]] }
};
function gsxPistolTrigger(shape, tab, shoe) {
  var T = GSX_PT[shape] || GSX_PT.curved, P = GSX_PS, poly = shape === "curved" || !GSX_PT[shape];
  if (shoe === undefined) shoe = poly ? "polymer" : "steel";
  // the part of the shoe that is inside the frame, round the pin
  var top = [[77.4, -36.5], [76.5, -33], [76.2, -28], [77.5, -21.5, 2], [79.5, -18.6, 2], [86.3, -18.6, 2.5], [86.6, -24, 2]];
  var body = q(N(top.concat(T.body), poly ? 1.1 : 0.7), -T.hw, T.hw, poly ? 1.2 : 0.8, 2);
  // the safety lever: front arm in the face, pivot, rear arm out of the back
  var lever = T.tab.concat([[80, -40.6], [74, -39.2], [70.9, -38.5, 0.4], [71.7, -36.2, 0.4], [75, -37.6], [79.5, -38.7], [83.5, -38.5]]);
  var b = new U().add(shoe, body).add(tab || "polymer", q(N(lever, 0.6), -0.85, 0.85, 0.25));
  b.add("steel", Q(0.75, -T.hw - 0.04, T.hw + 0.04, 81.3, -39.5, 10));
  return b.build();
}
// frame pins: trigger pin, locking block pin and the polymer trigger housing pin, each a little below the surface
function gsxPistolPins() {
  var P = GSX_PS, b = new U();
  [[P.pinT, 2.0, P.fwB - 0.35, "steel"], [P.pinL, 1.45, P.fwB - 1.3, "steel"], [P.pinH, 2.0, P.fwB - 0.9, "polymer"]].forEach(function (n) {
    var r = n[1], h = n[2];
    b.add(n[3], gsxTurnZ([[-h, 0], [-h, r - 0.3], [-h + 0.3, r], [h - 0.3, r], [h, r - 0.3], [h, 0]], n[0][0], n[0][1], 18));
  });
  return b.build();
}
// slide stop lever on the left side: the ridged thumb pad at the frame's top edge, its bar running forward inside
// the frame to the trigger pin it turns on
var GSX_PSTOP = { std: [49.5, 59.8, -18.6, 1.9], ext: [47.0, 60.2, -19.7, 3.0], large: [45.5, 61.0, -20.5, 3.7] };
function gsxPistolStop(style) {
  var S = GSX_PSTOP[style] || GSX_PSTOP.std, P = GSX_PS, w = P.fwB, x0 = S[0], x1 = S[1], y0 = S[2], y1 = P.fTop - 0.2, pr = S[3];
  var b = new U();
  b.add("steel", q(N([[x0, y0, 1.5], [x1, y0, 1.2], [x1 + 0.4, y1, 0.8], [x0 + 1.2, y1, 0.8]], 1), -(w + pr), -(w - 0.3), 0.5, 2));
  var n = Math.max(3, Math.round((y1 - y0 - 1.6) / 1.75)), st = (y1 - y0 - 2.0) / n;
  for (var k = 0; k < n; k++) { var y = y0 + 1.0 + st * (k + 0.5); b.add("steel", z(x0 + 1.3, x1 - 1.0, y - 0.42, y + 0.42, -(w + pr + 0.42), -(w + pr - 0.2), 0.2)); }
  if (style === "large") b.add("steel", z(x0, x1, y0 - 0.2, y0 + 1.5, -(w + pr + 1.3), -(w + pr - 0.3), 0.5));
  // the bar and its tab (inside the frame's wall when assembled)
  b.add("steel", q(N([[x1 - 1, -12.4], [66, -12.7], [80, -18.6], [85.7, -20.1, 1.5], [85.7, -24.2, 1.5], [81, -24.2, 1.5], [77, -21.5], [66, -16.2], [x1 - 1, -15.8]], 0.5), -(w - 0.25), -(w - 1.35), 0.2));
  b.add("steel", z(51, 57, -13.2, -11.9, -(w - 0.3), -(w - 5.4), 0.3));
  return b.build();
}
// slide lock: a ridged tab in the scooped recess on each side, pulled down to take the slide off
function gsxPistolLock() {
  var P = GSX_PS, c = P.lock, f = P.fwB - 1.0, b = new U(), piv = [c[0], c[1], 0];
  var tabp = function (g) { return Ut(g, -18, piv); };
  var t0 = tabp(q(N([[c[0] - 2, c[1] - 4.05], [c[0] + 2, c[1] - 4.05], [c[0] + 2, c[1] + 4.05], [c[0] - 2, c[1] + 4.05]], 0.9), f - 0.3, f + 1.15, 0.4, 2));
  b.add("steel", t0, Ur(t0));
  for (var k = 0; k < 5; k++) { var y = c[1] - 2.9 + k * 1.45, r = tabp(z(c[0] - 1.7, c[0] + 1.7, y - 0.3, y + 0.3, f + 1.0, f + 1.45, 0.15)); b.add("steel", r, Ur(r)); }
  b.add("steel", X(c[0] - 1.6, c[0] + 1.6, c[1] - 1.9, c[1] + 1.9, -(f - 0.1), f - 0.1));
  return b.build();
}
// magazine catch: the ridged button on the left side, set across the grip behind the trigger guard; its other end
// shows flush on the right
var GSX_PCATCH = { std: [3.2, 5.05, 0.7], ext: [3.4, 5.3, 2.0], large: [3.9, 5.9, 2.7] };
function gsxPistolCatch(style, e) {
  var C = GSX_PCATCH[style] || GSX_PCATCH.std, slim = e !== undefined && e < 9.1, w = slim ? 11.65 : 13.7;      // e is the base frame's half width at the button: 9.64, slim 8.55
  var tc = 7.7, ec = 8.6, ht = C[0], he = C[1], top = w + C[2] - 1.0, mat = style === "large" ? "steel" : "polymer", b = new U();
  var R = function (t0, t1, e0, e1, r) { return N([Mr(t0, e0), Mr(t0, e1), Mr(t1, e1), Mr(t1, e0)], r); };
  b.add(mat, q(R(tc - ht, tc + ht, ec - he, ec + he, 0.8), -top, -(w - 3.2), 0.55, 2));
  var n = Math.round((2 * he - 1.2) / 1.05);
  for (var k = 0; k < n; k++) { var ee = ec - he + 0.9 + k * (2 * he - 1.8) / (n - 1); b.add(mat, q(R(tc - ht + 0.6, tc + ht - 0.6, ee - 0.24, ee + 0.24, 0.1), -(top + 0.36), -(top - 0.1), 0.12)); }
  b.add(mat, q(R(tc - 1.9, tc + 1.9, ec - 4.2, ec + 4.2, 0.3), -(w - 2.8), w - 2.2));
  b.add(mat, q(R(tc - 2.3, tc + 2.3, ec - 3.2, ec + 3.2, 0.6), w - 2.4, w + 0.14, 0.2));
  return b.build();
}
// parts that only move up with the frame's top: trigger bar, trigger housing with the ejector, locking block
function gsxPistolUp(o) { return gsxPsMoved(o, 0, 3.3); }
