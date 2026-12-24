// ---------- rimfire semi-auto: the receiver in the Ruger 10/22 pattern as one machined solid (2026-12-23) ----------
// Shape only, no markings. Same outline, size and cut-outs as the base (flat sides, half-round top, the 15.5 mm round
// at the top of the back), but drawn as one solid with broken edges instead of a bevelled loft: the round at the back
// meets the half-round top without a seam, the port has rounder corners and a 0.8 mm machined chamfer, the slot the
// charging handle rides in has round ends, and the three cross pins sit in real holes (the base drew a raised disc
// round each pin, which a 10/22 does not have).
function gsxRfRcv() {
  var S = GSXS, X0 = ot.REC_X0, B = ot.REC_BOTTOM, H = ot.REC_HALF, top = 5 + H;
  // cross-section in (z, y): flat sides to y 5, half-round top; open far below (the side outline sets the bottom)
  var pts = [[-H, B - 30, 0], [H, B - 30, 0], [H, 5, 0]];
  for (var k = 1; k < 24; k++) { var a = k / 24 * Math.PI; pts.push([H * Math.cos(a), 5 + H * Math.sin(a), 0]); }
  pts.push([-H, 5, 0]);
  var sec = gsxShape(pts, 0, 0.25);
  var secP = { f: function (x, y, z) { return sec.d(z, y); }, b: [X0 - 1, B - 30, -H - 0.5, 1, top + 0.5, H + 0.5] };
  // side outline: front face, bottom, back face and the round at the top of the back (tangent to the top)
  var R = 15.5, cx = X0 + 14, cy = top - R, prof = [[0, B, 1.2], [0, top + 20, 0], [cx, top + 20, 0], [cx, top + 0.01, 0]];
  for (var j = 1; j <= 16; j++) {
    var ang = Math.PI / 2 + j / 16 * (Math.PI / 2), px = cx + R * Math.cos(ang);
    if (px <= X0) break;
    prof.push([px, cy + R * Math.sin(ang), 0]);
  }
  prof.push([X0, cy + Math.sqrt(R * R - (X0 - cx) * (X0 - cx)), 0], [X0, B, 1.2]);
  var body = S.inter(secP, S.extrude(gsxShape(prof, 0, 0.25), H + 6, 0), 1.1);
  // port with a 0.8 mm 45 degree chamfer following the outer surface
  var pr = gsxShape([[-62, -1, 2.5], [-24, -1, 2.5], [-24, 13, 2.5], [-62, 13, 2.5]], 0, 0.25);
  var port = { f: function (x, y, z) { var dep = -sec.d(z, y); return Math.max(pr.d(x, y) - Math.max(0, 0.8 - dep), 4.5 - z); },
    b: [-65, -4, 4.5, -21, 16, H + 6] };
  // charging-handle slot with round ends
  var sl = gsxShape([[-112, -7, 3.25], [-28, -7, 3.25], [-28, -0.4, 3.25], [-112, -0.4, 3.25]], 0, 0.25);
  var slot = { f: function (x, y, z) { var dep = -sec.d(z, y); return Math.max(sl.d(x, y) - Math.max(0, 0.5 - dep), 9.6 - z); },
    b: [-114, -9, 9.6, -26, 1.6, H + 6] };
  var cuts = [port, slot, S.box(X0 + 2, -12, B - 1, -9.5, -10.6, 10.6, 0)];
  // holes for the cross pins (the pins are their own parts), with a small chamfer at each end
  var hole = function (x, y, r) {
    return { f: function (px, py, pz) { var d = Math.sqrt((px - x) * (px - x) + (py - y) * (py - y)); return d - r - Math.max(0, 0.4 - (H - Math.abs(pz))); },
      b: [x - r - 1, y - r - 1, -H - 1, x + r + 1, y + r + 1, H + 1] };
  };
  cuts.push(hole(ot.HAMMER_X, ot.PIN_Y, 2.75), hole(ot.TRIGGER_X, ot.PIN_Y, 2.75), hole(ot.BOLT_STOP[0], ot.BOLT_STOP[1], 2.55));
  var rcv = S.sub.apply(null, [body, 0.4].concat(cuts));
  return gsxPart().sdf("metal", rcv, 0.45, { lip: 1.0 }).out();
}
